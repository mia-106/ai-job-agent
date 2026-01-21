const { createContext, useContext, useState, useEffect } = React;

// App Context for global state management
const AppContext = createContext();

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within AppProvider');
    }
    return context;
};

export const AppProvider = ({ children }) => {
    const [state, setState] = useState({
        // Navigation
        currentPage: 'hero',

        // User Configuration
        apiKey: '',
        jobDescriptions: [''],
        resumeFile: null,
        resumeText: '',

        // Diagnostic Results
        diagnosticResults: null,
        learningPlan: null,

        // Refinement Data
        refinementStep: 1,
        existingStrengths: [],
        newAchievements: '',
        refinedResume: {
            basicInfo: '',
            summary: '',
            experience: '',
            skills: ''
        },
        coachConversation: [],

        // Interview Data
        interviewStage: 0, // 0: TA, 1: HM, 2: Director, 3: HRBP
        interviewMessages: [],
        interviewReport: null,
        customQuestionBank: [],

        // Backup settings
        backupDays: 30,
        dailyHours: 2
    });

    // Load state from localStorage on mount
    useEffect(() => {
        const savedState = StorageService.load();
        if (savedState) {
            setState(prevState => ({ ...prevState, ...savedState }));
        }
    }, []);

    // Save state to localStorage whenever it changes
    useEffect(() => {
        StorageService.save(state);
    }, [state]);

    const updateState = (updates) => {
        setState(prevState => ({ ...prevState, ...updates }));
    };

    const navigateTo = (page) => {
        updateState({ currentPage: page });
    };

    const resetDiagnostic = () => {
        updateState({
            diagnosticResults: null,
            learningPlan: null
        });
    };

    const resetRefinement = () => {
        updateState({
            refinementStep: 1,
            existingStrengths: [],
            newAchievements: '',
            refinedResume: {
                basicInfo: '',
                summary: '',
                experience: '',
                skills: ''
            },
            coachConversation: []
        });
    };

    const resetInterview = () => {
        updateState({
            interviewStage: 0,
            interviewMessages: [],
            interviewReport: null
        });
    };

    const value = {
        state,
        updateState,
        navigateTo,
        resetDiagnostic,
        resetRefinement,
        resetInterview
    };

    return React.createElement(AppContext.Provider, { value }, children);
};

window.AppContext = AppContext;
window.AppProvider = AppProvider;
window.useApp = useApp;
