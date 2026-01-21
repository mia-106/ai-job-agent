// Main Application Entry Point

const { useState, useEffect } = React;

// Main App Component
const App = () => {
    const { state } = useApp();

    // Initialize Lucide icons
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [state.currentPage]);

    // Render current page based on state
    const renderPage = () => {
        switch (state.currentPage) {
            case 'hero':
                return React.createElement(HeroPage);
            case 'diagnostic':
                return React.createElement(DiagnosticPage);
            case 'refinement':
                return React.createElement(RefinementPage);
            case 'interview':
                return React.createElement(InterviewPage);
            default:
                return React.createElement(HeroPage);
        }
    };

    return React.createElement(
        'div',
        { className: 'min-h-screen' },
        renderPage()
    );
};

// Initialize the application
const root = document.getElementById('app');
const rootElement = React.createElement(
    AppProvider,
    null,
    React.createElement(App)
);

ReactDOM.render(rootElement, root);
