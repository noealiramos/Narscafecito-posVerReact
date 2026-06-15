export default function CoffeeBeanIcon({ className = '' }) {
  const classes = ['coffee-bean', className].filter(Boolean).join(' ');

  return <span className={classes} aria-hidden="true" />;
}
