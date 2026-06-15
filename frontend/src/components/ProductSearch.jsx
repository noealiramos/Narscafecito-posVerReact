export default function ProductSearch({ value, onChange }) {
  return (
    <label className="search-field">
      Buscar productos
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar producto por nombre..."
      />
    </label>
  );
}
