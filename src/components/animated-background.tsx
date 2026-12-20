/** Fundo escuro com blobs de cor; animação e estática definidas em globals.css. */
export function AnimatedBackground() {
  return (
    <div className="bg-scene" aria-hidden="true" data-testid="animated-background">
      <div className="bg-blob bg-blob--cyan" />
      <div className="bg-blob bg-blob--violet" />
      <div className="bg-blob bg-blob--indigo" />
    </div>
  );
}
