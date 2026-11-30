export default function ComingSoon({ title, phase }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 text-slate-500">
        This page is scaffolded and will be fully built in {phase}. Routing, layout, and
        navigation to it already work.
      </p>
    </div>
  );
}
