using VaultRAG.Application.Common.Results;

namespace VaultRAG.Api.Common;

public static class ResultExtensions
{
    public static IResult ToHttpResult(this Result result)
    {
        ArgumentNullException.ThrowIfNull(result);

        if (result.IsSuccess)
        {
            return Results.NoContent();
        }

        var error = result.Error ?? Error.Unexpected("The result failed without an error.");
        return error.Type switch
        {
            ErrorType.Validation => Results.ValidationProblem(
                error.ValidationErrors?.ToDictionary(
                    pair => pair.Key,
                    pair => pair.Value,
                    StringComparer.Ordinal)
                    ?? new Dictionary<string, string[]>(StringComparer.Ordinal),
                title: error.Message,
                extensions: Code(error)),
            ErrorType.NotFound => Problem(StatusCodes.Status404NotFound, error),
            ErrorType.Conflict => Problem(StatusCodes.Status409Conflict, error),
            ErrorType.Forbidden => Problem(StatusCodes.Status403Forbidden, error),
            _ => Problem(StatusCodes.Status500InternalServerError, error),
        };
    }

    public static IResult ToHttpResult<T>(this Result<T> result)
    {
        ArgumentNullException.ThrowIfNull(result);

        return result.IsSuccess ? Results.Ok(result.Value) : result.ToHttpResult();
    }

    private static IResult Problem(int statusCode, Error error) =>
        Results.Problem(statusCode: statusCode, title: error.Message, extensions: Code(error));

    private static Dictionary<string, object?> Code(Error error) =>
        new(StringComparer.Ordinal) { ["code"] = error.Code };
}