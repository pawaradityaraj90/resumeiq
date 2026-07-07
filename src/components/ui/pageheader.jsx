export default function PageHeader({ title, subtitle, icon: Icon }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-1">
        {Icon && (
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Icon className="w-5 h-5 text-white" />
          </div>
        )}
        <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
      </div>
      {subtitle && <p className="text-gray-600 dark:text-gray-400 ml-13">{subtitle}</p>}
    </div>
  );
}