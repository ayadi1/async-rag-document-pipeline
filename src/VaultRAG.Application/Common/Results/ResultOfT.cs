namespace VaultRAG.Application.Common.Results;

public sealed class Result<T> : Result
{
    private readonly T _value;

    private Result(T value)
        : base(null) => _value = value;

    private Result(Error error)
        : base(error) => _value = default!;

    public T Value =>
        IsSuccess ? _value : throw new InvalidOperationException("A failed result has no value.");

    public static Result<T> Ok(T value) => new(value);

    public static new Result<T> Fail(Error error) => new(error);
}