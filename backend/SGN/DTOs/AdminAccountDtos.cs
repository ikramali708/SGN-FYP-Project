namespace SGN_Backend.DTOs;

/// <summary>
/// Admin self-service account update (email and/or password).
/// </summary>
public class AdminAccountUpdateDto
{
    public string? CurrentPassword { get; set; }

    public string? NewEmail { get; set; }

    public string? NewPassword { get; set; }

    public string? ConfirmPassword { get; set; }
}

public class AdminAccountEmailResponseDto
{
    public string Email { get; set; } = string.Empty;
}

public class AdminAccountUpdateResponseDto
{
    public string Message { get; set; } = string.Empty;
    /// <summary>
    /// True when email or password was changed; client should discard JWT and re-login.
    /// </summary>
    public bool MustReLogin { get; set; }
}
