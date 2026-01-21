// Reusable UI Components

// Bento Card Component
const BentoCard = ({ children, className = '', onClick, hover = true }) => {
    const hoverClass = hover ? 'bento-card' : '';
    return React.createElement(
        'div',
        {
            className: `${hoverClass} p-8 ${className}`,
            onClick: onClick,
            style: onClick ? { cursor: 'pointer' } : {}
        },
        children
    );
};

// Button Component
const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, loading = false }) => {
    const baseClass = variant === 'primary' ? 'btn-primary' : 'btn-secondary';

    return React.createElement(
        'button',
        {
            className: `${baseClass} ${className}`,
            onClick: onClick,
            disabled: disabled || loading
        },
        loading ? '处理中...' : children
    );
};

// Progress Bar Component
const ProgressBar = ({ progress, className = '' }) => {
    return React.createElement(
        'div',
        { className: `progress-bar ${className}` },
        React.createElement('div', {
            className: 'progress-fill',
            style: { width: `${progress}%` }
        })
    );
};

// Empty State Component
const EmptyState = ({ icon, title, description, action }) => {
    return React.createElement(
        'div',
        { className: 'empty-state fade-in' },
        icon && React.createElement('div', { className: 'text-6xl mb-4' }, icon),
        React.createElement('h3', { className: 'text-xl font-bold text-gray-800 mb-2' }, title),
        React.createElement('p', { className: 'text-gray-600 mb-6' }, description),
        action && action
    );
};

// Navigation Component
const Navigation = ({ onBack }) => {
    return React.createElement(
        'div',
        { className: 'mb-6' },
        React.createElement(
            'button',
            {
                onClick: onBack,
                className: 'flex items-center gap-2 text-indigo-deep hover:text-blue-600 transition-colors font-semibold'
            },
            '← 返回首页'
        )
    );
};

// Icon Component (using Lucide)
const Icon = ({ name, size = 24, className = '' }) => {
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, []);

    return React.createElement('i', {
        'data-lucide': name,
        className: className,
        style: { width: size, height: size }
    });
};

// Loading Spinner
const LoadingSpinner = () => {
    return React.createElement(
        'div',
        { className: 'flex items-center justify-center p-12' },
        React.createElement(
            'div',
            { className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-deep' }
        )
    );
};

// Card with gradient background
const GradientCard = ({ children, className = '' }) => {
    return React.createElement(
        'div',
        {
            className: `bento-card ${className}`,
            style: {
                background: 'linear-gradient(135deg, #E0E7FF 0%, #FCE7F3 100%)'
            }
        },
        children
    );
};

// Score Display Component
const ScoreDisplay = ({ score, label }) => {
    return React.createElement(
        'div',
        { className: 'text-center' },
        React.createElement(
            'div',
            { className: 'text-6xl font-black gradient-text mb-2' },
            score
        ),
        React.createElement(
            'div',
            { className: 'text-sm font-semibold text-gray-600' },
            label
        )
    );
};

// Export components
window.BentoCard = BentoCard;
window.Button = Button;
window.ProgressBar = ProgressBar;
window.EmptyState = EmptyState;
window.Navigation = Navigation;
window.Icon = Icon;
window.LoadingSpinner = LoadingSpinner;
window.GradientCard = GradientCard;
window.ScoreDisplay = ScoreDisplay;
