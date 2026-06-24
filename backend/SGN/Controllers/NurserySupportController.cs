using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SGN.Core.Interfaces;
using SGN.Core.Models;
using System.Security.Claims;

namespace SGN_Backend.Controllers;

[Route("api/nursery/support")]
[ApiController]
[Authorize(Roles = "NurseryOwner")]
[ApiExplorerSettings(GroupName = "NURSERY")]
[Tags("Nursery")]
public class NurserySupportController : ControllerBase
{
    private readonly ISupportService _supportService;

    public NurserySupportController(ISupportService supportService)
    {
        _supportService = supportService;
    }

    /// <summary>
    /// List support tickets addressed to this nursery (admin outreach).
    /// </summary>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetTickets()
    {
        if (!TryGetNurseryId(out var nurseryId))
            return Unauthorized(new { message = "Invalid nursery token." });
        var result = await _supportService.GetNurserySupportTicketsAsync(nurseryId);
        return StatusCode(result.StatusCode, result.Response);
    }

    /// <summary>
    /// Get a ticket with replies for the authenticated nursery owner.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(SupportTicketDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetTicket(int id)
    {
        if (!TryGetNurseryId(out var nurseryId))
            return Unauthorized(new { message = "Invalid nursery token." });
        var result = await _supportService.GetNurseryTicketByIdAsync(nurseryId, id);
        return StatusCode(result.StatusCode, result.Response);
    }

    /// <summary>
    /// Add a nursery owner reply to a ticket.
    /// </summary>
    [HttpPost("{id:int}/reply")]
    [ProducesResponseType(typeof(SupportTicketDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Reply(int id, [FromBody] ReplyDto dto)
    {
        if (!TryGetNurseryId(out var nurseryId))
            return Unauthorized(new { message = "Invalid nursery token." });
        if (dto is null)
            return BadRequest(new { message = "Request body is required." });
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        var result = await _supportService.ReplyAsNurseryOwnerAsync(nurseryId, id, dto);
        return StatusCode(result.StatusCode, result.Response);
    }

    private bool TryGetNurseryId(out int nurseryId)
    {
        var claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return int.TryParse(claimValue, out nurseryId);
    }
}
