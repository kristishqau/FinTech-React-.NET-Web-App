using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;

namespace backend.Security;

public sealed class DashboardAccess
{
    public const string Issuer = "FinTechDashboard.API";
    public const string Audience = "FinTechDashboard.Admin";
    private readonly PasswordHasher<string> hasher = new();
    private readonly string? username;
    private readonly string? passwordHash;
    public SymmetricSecurityKey? SigningKey { get; }

    private DashboardAccess(string? username, string? password, SymmetricSecurityKey? key)
    {
        this.username = username;
        passwordHash = username is not null && password is not null
            ? hasher.HashPassword(username, password)
            : null;
        SigningKey = key;
    }

    public static DashboardAccess FromConfiguration(IConfiguration configuration)
    {
        var username = configuration["Admin:Username"];
        var password = configuration["Admin:Password"];
        var encodedKey = configuration["Admin:SigningKey"];
        if (string.IsNullOrEmpty(username) && string.IsNullOrEmpty(password) && string.IsNullOrEmpty(encodedKey))
        {
            return new DashboardAccess(null, null, null);
        }
        if (string.IsNullOrWhiteSpace(username) || password is null || password.Length is < 16 or > 256 ||
            string.IsNullOrWhiteSpace(encodedKey))
        {
            throw new InvalidOperationException("Configure all Admin settings and use a password of 16 to 256 characters.");
        }
        byte[] keyBytes;
        try
        {
            keyBytes = Convert.FromBase64String(encodedKey);
        }
        catch (FormatException error)
        {
            throw new InvalidOperationException("Admin:SigningKey must be Base64 encoded.", error);
        }
        if (keyBytes.Length < 32)
        {
            throw new InvalidOperationException("Admin:SigningKey must contain at least 32 random bytes.");
        }
        return new DashboardAccess(username, password, new SymmetricSecurityKey(keyBytes));
    }

    public bool Verify(string candidate, string password)
    {
        if (username is null || passwordHash is null)
        {
            return false;
        }
        var validPassword = hasher.VerifyHashedPassword(username, passwordHash, password)
            != PasswordVerificationResult.Failed;
        return validPassword && string.Equals(candidate, username, StringComparison.Ordinal);
    }
}
