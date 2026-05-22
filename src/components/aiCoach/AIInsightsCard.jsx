const AIInsightsCard = ({ title, children, loading }) => {
  return (
    <div className="google-card p-6 bg-white border border-[#dadce0] rounded-2xl">
      <h3 className="text-sm font-semibold text-[#202124] uppercase tracking-wider mb-3">{title}</h3>
      <div className="min-h-[64px]">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1a73e8]"></div>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default AIInsightsCard;
