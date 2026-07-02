export function Logo(props: React.ComponentProps<'div'>) {
  return (
    <div className="flex items-center gap-10 text-foreground" {...props}>
      <span className="grid size-32 place-items-center rounded-md bg-foreground text-base font-medium text-background">
        C
      </span>
      <span className="text-xl font-light lowercase">Collab.ly Lab</span>
    </div>
  );
}
