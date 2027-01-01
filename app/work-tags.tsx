import styles from "./work-tags.module.css";

export default function WorkTags({
  tags,
  compact = false,
}: {
  tags?: string[];
  compact?: boolean;
}) {
  if (!tags?.length) return null;
  const visible = compact ? tags.slice(0, 3) : tags;
  return (
    <ul
      className={compact ? styles.compact : styles.tags}
      aria-label="Tag dan skill"
    >
      {visible.map((tag) => (
        <li key={tag} title={tag}>
          {tag}
        </li>
      ))}
      {visible.length < tags.length && <li>+{tags.length - visible.length}</li>}
    </ul>
  );
}
