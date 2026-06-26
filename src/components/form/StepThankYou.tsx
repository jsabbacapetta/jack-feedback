export default function StepThankYou({ projectName }: { projectName: string }) {
  return (
    <div className="w-full max-w-md text-left space-y-4">
      <p className="meta-label">feedback inviato</p>
      <h2 className="text-3xl">
        Grazie<span className="text-[var(--jsc-rosso)] cursor-blink">_</span>
      </h2>
      <p className="text-muted-foreground">
        Il tuo feedback per {projectName} è stato registrato.
      </p>
      <p className="text-sm text-muted-foreground">
        Il tuo contributo è prezioso per migliorare i prossimi percorsi.
      </p>
    </div>
  )
}
