namespace VaultRAG.Application.Common.Results;

public sealed record Error(
    string Code,
    string Message,
    ErrorType Type,
    IReadOnlyDictionary<string, string[]>? ValidationErrors = null)
{
    public static Error Validation(IReadOnlyDictionary<string, string[]> errors) =>
        new("validation", "One or more validation errors occurred.", ErrorType.Validation, errors);

    public static Error NotFound(string message) =>
        new("not_found", message, ErrorType.NotFound);

    public static Error Conflict(string message) =>
        new("conflict", message, ErrorType.Conflict);

    public static Error Forbidden(string message) =>
        new("forbidden", message, ErrorType.Forbidden);

    public static Error Unexpected(string message) =>
        new("unexpected", message, ErrorType.Unexpected);
}