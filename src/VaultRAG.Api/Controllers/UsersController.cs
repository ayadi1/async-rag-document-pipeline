using System.Security.Claims;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace VaultRAG.Api.Controllers;

[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    [HttpGet("/me")]
    [Authorize]
    public IActionResult GetCurrentUser()
    {
        var userId = User.FindFirstValue("sub");
        var email = User.FindFirstValue("email");
        var name = User.FindFirstValue("name");
        var roles = User.FindAll("role").Select(c => c.Value).ToList();

        return Ok(new
        {
            Id = userId,
            Email = email,
            Name = name,
            Roles = roles,
            Claims = User.Claims.Select(c => new { c.Type, c.Value })
        });
    }
}