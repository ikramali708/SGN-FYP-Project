using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SGN.Core.Security;
using SGN.Domain.Interfaces;
using SGN_Backend.DTOs;

namespace SGN_Backend.Controllers;

/// <summary>
/// Admin account email/password (self-service, DB-backed User with role Admin).
/// </summary>
[Route("api/admin/account")]
[ApiController]
[Authorize(Roles = "Admin")]
[ApiExplorerSettings(GroupName = "ADMIN")]
[Tags("Admin Account")]
public class AdminAccountController : ControllerBase
{
    private const int MinPasswordLength = 6;
    private readonly IUserRepository _userRepo;
    private readonly ILogger<AdminAccountController> _logger;

    public AdminAccountController(IUserRepository userRepo, ILogger<AdminAccountController> logger)
    {
        _userRepo = userRepo;
        _logger = logger;
    }

    /// <summary>
    /// Returns the authenticated admin's email (no password fields).
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(AdminAccountEmailResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetAccount()
    {
        try
        {
            if (!TryGetUserId(out var userId))
            {
                _logger.LogWarning("Admin account GET: missing or invalid user id claim.");
                return Unauthorized("Invalid session.");
            }

            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null)
            {
                _logger.LogWarning("Admin account GET: user {UserId} not found.", userId);
                return NotFound("Account not found.");
            }

            if (!string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Admin account GET: user {UserId} is not Admin.", userId);
                return Forbid();
            }

            return Ok(new AdminAccountEmailResponseDto { Email = user.Email });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin account GET failed.");
            return StatusCode(StatusCodes.Status500InternalServerError, "Unable to load account.");
        }
    }

    /// <summary>
    /// Updates admin email and/or password. Current password is always required.
    /// </summary>
    [HttpPut]
    [ProducesResponseType(typeof(AdminAccountUpdateResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateAccount([FromBody] AdminAccountUpdateDto dto)
    {
        try
        {
            if (dto == null)
                return BadRequest("Request body is required.");

            if (!TryGetUserId(out var userId))
            {
                _logger.LogWarning("Admin account PUT: missing or invalid user id claim.");
                return Unauthorized("Invalid session.");
            }

            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null)
            {
                _logger.LogWarning("Admin account PUT: user {UserId} not found.", userId);
                return NotFound("Account not found.");
            }

            if (!string.Equals(user.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                _logger.LogWarning("Admin account PUT: user {UserId} is not Admin.", userId);
                return Forbid();
            }

            var currentPassword = dto.CurrentPassword ?? string.Empty;
            if (string.IsNullOrWhiteSpace(currentPassword))
                return BadRequest("Current password is required.");

            if (!PasswordVerification.SafeVerify(currentPassword, user.Password))
            {
                _logger.LogWarning("Admin account PUT: incorrect current password for user {UserId}.", userId);
                return BadRequest("Current password is incorrect.");
            }

            var newEmailTrimmed = string.IsNullOrWhiteSpace(dto.NewEmail) ? null : dto.NewEmail.Trim();
            var newPassword = dto.NewPassword;
            var confirmPassword = dto.ConfirmPassword;

            var wantsEmailChange = newEmailTrimmed != null &&
                !string.Equals(newEmailTrimmed, user.Email, StringComparison.OrdinalIgnoreCase);
            var wantsPasswordChange = !string.IsNullOrWhiteSpace(newPassword);

            if (!wantsEmailChange && !wantsPasswordChange)
                return BadRequest("Provide a new email or new password to update.");

            if (wantsEmailChange)
            {
                if (!new EmailAddressAttribute().IsValid(newEmailTrimmed))
                    return BadRequest("Invalid email format.");

                var existing = await _userRepo.GetByEmailAsync(newEmailTrimmed!);
                if (existing != null && existing.UserId != user.UserId)
                    return Conflict("That email is already in use.");
            }

            if (wantsPasswordChange)
            {
                if (newPassword!.Length < MinPasswordLength)
                    return BadRequest($"New password must be at least {MinPasswordLength} characters.");

                if (string.IsNullOrWhiteSpace(confirmPassword) || !string.Equals(newPassword, confirmPassword, StringComparison.Ordinal))
                    return BadRequest("New password and confirm password do not match.");
            }

            var mustReLogin = false;

            if (wantsEmailChange)
            {
                user.Email = newEmailTrimmed!;
                mustReLogin = true;
            }

            if (wantsPasswordChange)
            {
                user.Password = BCrypt.Net.BCrypt.HashPassword(newPassword!);
                mustReLogin = true;
            }

            await _userRepo.UpdateAsync(user);

            _logger.LogInformation("Admin account updated for user {UserId}. EmailChanged={EmailChanged} PasswordChanged={PasswordChanged}",
                userId, wantsEmailChange, wantsPasswordChange);

            return Ok(new AdminAccountUpdateResponseDto
            {
                Message = "Account updated successfully.",
                MustReLogin = mustReLogin
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Admin account PUT failed.");
            return StatusCode(StatusCodes.Status500InternalServerError, "Unable to update account.");
        }
    }

    private bool TryGetUserId(out int userId)
    {
        var claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(claimValue, out userId);
    }
}
