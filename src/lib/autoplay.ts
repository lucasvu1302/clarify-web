export function shouldAutoPlayShowcase({
  inView,
  reducedMotion,
}: {
  readonly inView: boolean;
  readonly reducedMotion: boolean;
}): boolean {
  return Boolean(inView && !reducedMotion);
}
