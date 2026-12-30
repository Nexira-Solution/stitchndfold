const STYLES = {
  placed: 'bg-[#EDE2E6] text-[#3A2A24] border border-[#E3D4D9]',
  confirmed: 'bg-[#ECE0EC] text-[#9A564E] border border-[#D59E96]',
  packed: 'bg-[#F5EBD8] text-[#805C2B] border border-[#DFD1BF]',
  shipped: 'bg-[#EFE6DC] text-[#4E3A32] border border-[#D8C2B8]',
  delivered: 'bg-[#E6E9DF] text-[#5F684D] border border-[#C6CEB4]',
  cancelled: 'bg-[#F9E6E4] text-[#9A564E] border border-[#D59E96]',
  returned: 'bg-[#F4DFDC] text-[#76605F] border border-[#E3D4D9]',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-3 py-0.5 rounded-full text-xs font-medium capitalize ${
        STYLES[status] || 'bg-[#EDE2E6] text-[#3A2A24] border border-[#E3D4D9]'
      }`}
    >
      {status}
    </span>
  );
}
