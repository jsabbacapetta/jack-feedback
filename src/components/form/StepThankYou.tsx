export default function StepThankYou({ projectName }: { projectName: string }) {
  return (
    <div className="w-full max-w-md text-center space-y-4">
      <div className="text-6xl">✅</div>
      <h2 className="text-2xl font-semibold">Grazie!</h2>
      <p className="text-muted-foreground">
        Il tuo feedback per <strong>{projectName}</strong> è stato inviato con successo.
      </p>
      <p className="text-sm text-muted-foreground">
        Il tuo contributo è prezioso per migliorare i prossimi percorsi.
      </p>
    </div>
  )
}
