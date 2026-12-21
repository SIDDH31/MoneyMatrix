import Link from 'next/link';
export function Brand() {
  return (
    <Link href="/" className="mm-brand" aria-label="MoneyMatrix home">
      <svg viewBox="0 0 42 34" fill="currentColor" aria-hidden="true">
        <path d="M1 32V3h8l12 15L33 3h8v29h-8V15L21 30 9 15v17Z" />
        <path d="M14 3h14l-7 9Z" opacity=".55" />
      </svg>
      MoneyMatrix
    </Link>
  );
}
