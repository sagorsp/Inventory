type ProfitCardProps = {
  title: string;
  value: string | number;
  color: 'blue' | 'yellow' | 'green';
};

export const ProfitCard = ({ title, value, color }: ProfitCardProps) => {
  const colors = {
    blue: 'border-blue-500 bg-blue-50 text-blue-700',
    yellow: 'border-yellow-500 bg-yellow-50 text-yellow-700',
    green: 'border-green-500 bg-green-50 text-green-700',
  };
  return (
    <div className={`p-4 bg-white rounded-lg shadow border-l-4 ${colors[color]}`}>
      <h3 className="text-sm font-medium text-gray-500 truncate">{title}</h3>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
};