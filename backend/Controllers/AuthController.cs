using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using backend.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.Tokens;

namespace backend.Controllers;

[Route("api/auth")]
[ApiController]
public sealed class AuthController(DashboardAccess access) : ControllerBase
{
    [HttpPost("login")]
    [EnableRateLimiting("login")]
    public IActionResult Login(LoginModel login)
    {
        if (access.SigningKey is not { } key)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable);
        }
        if (!access.Verify(login.Username, login.Password))
        {
            return Unauthorized();
        }
        var claims = new[] { new Claim("sub", login.Username), new Claim("role", "Admin") };
        var token = new JwtSecurityToken(
            DashboardAccess.Issuer, DashboardAccess.Audience, claims,
            expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return Ok(new { token = new JwtSecurityTokenHandler().WriteToken(token) });
    }
}

public sealed record LoginModel(
    [Required, StringLength(128)] string Username,
    [Required, StringLength(256)] string Password);
