export default function CategoryBadge({ category }) {
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-100">
      {category}
    </span>
  );
}
