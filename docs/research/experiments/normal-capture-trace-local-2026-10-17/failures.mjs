export function combinedFailure(primary, cleanup) {
    const errors = [...(primary ? [primary] : []), ...cleanup];
    if (errors.length === 0) return null;
    if (errors.length === 1) return errors[0];
    return new AggregateError(
        errors,
        'Collection and/or preservation/cleanup failed',
        { cause: primary ?? errors[0] }
    );
}
