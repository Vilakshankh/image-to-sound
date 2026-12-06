type ClassName<S> = string | ((state: S) => string | undefined) | undefined

export function cn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter((part): part is string => Boolean(part)).join(' ')
}

export function withClass<S>(
  base: string,
  extra?: ClassName<S>,
): ClassName<S> {
  if (typeof extra === 'function') {
    return (state: S) => cn(base, extra(state))
  }
  return cn(base, extra)
}
