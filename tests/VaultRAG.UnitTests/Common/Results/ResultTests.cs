using Shouldly;

using VaultRAG.Application.Common.Results;

namespace VaultRAG.UnitTests.Common.Results;

public sealed class ResultTests
{
    [Fact]
    public void Ok_IsSuccess()
    {
        var result = Result.Ok();

        result.IsSuccess.ShouldBeTrue();
        result.Error.ShouldBeNull();
    }

    [Fact]
    public void Fail_CarriesError()
    {
        var result = Result.Fail(Error.NotFound("missing"));

        result.IsSuccess.ShouldBeFalse();
        result.Error.ShouldNotBeNull();
        result.Error.Type.ShouldBe(ErrorType.NotFound);
        result.Error.Code.ShouldBe("not_found");
        result.Error.Message.ShouldBe("missing");
    }

    [Fact]
    public void GenericOk_ExposesValue()
    {
        var result = Result<int>.Ok(42);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ShouldBe(42);
    }

    [Fact]
    public void GenericFail_ThrowsWhenValueRequested()
    {
        var result = Result<int>.Fail(Error.Conflict("duplicate"));

        result.IsSuccess.ShouldBeFalse();
        result.Error.ShouldNotBeNull();
        result.Error.Type.ShouldBe(ErrorType.Conflict);
        Should.Throw<InvalidOperationException>(() => result.Value);
    }

    [Fact]
    public void ErrorFactories_MapTypesAndCodes()
    {
        Error.Validation(new Dictionary<string, string[]>(StringComparer.Ordinal)).Type.ShouldBe(ErrorType.Validation);
        Error.Forbidden("no").Code.ShouldBe("forbidden");
        Error.Unexpected("boom").Type.ShouldBe(ErrorType.Unexpected);
    }
}