// Shown while a page under /projects is rendering on the server
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl p-8">
      <p role="status">Loading...</p>
    </main>
  );
}
