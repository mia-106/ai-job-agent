// Interview Page - 模拟面试模块 (4-stage interviewer roles)

const InterviewPage = () => {
    const { state, updateState, navigateTo } = useApp();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [userInput, setUserInput] = useState('');
    const [showHint, setShowHint] = useState(false);

    const interviewers = [
        {
            role: 'TA',
            name: '招聘专员',
            description: '初步筛选候选人，关注基本信息、沟通能力和求职动机',
            focus: ['基本背景核实', '求职动机', '沟通表达', '职业稳定性'],
            avatar: '👔'
        },
        {
            role: 'HM',
            name: '业务经理',
            description: '评估专业技能和项目经验，深入了解技术能力',
            focus: ['技术深度', '项目经验', '问题解决能力', '团队协作'],
            avatar: '💼'
        },
        {
            role: 'Director',
            name: '部门总监',
            description: '考察战略思维、领导潜力和业务理解',
            focus: ['战略思维', '业务洞察', '领导潜力', '长期规划'],
            avatar: '🎯'
        },
        {
            role: 'HRBP',
            name: '资深 HRBP',
            description: '全面评估文化匹配度、价值观和职业发展',
            focus: ['文化契合', '价值观', '职业规划', '综合素质'],
            avatar: '🌟'
        }
    ];

    const currentInterviewer = interviewers[state.interviewStage];
    const isInterviewActive = state.interviewMessages.length > 0 && !state.interviewReport;
    const isInterviewComplete = state.interviewReport !== null;

    const handleStartInterview = async () => {
        if (!state.apiKey) {
            setError('请先在诊断模块配置 API Key');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Initialize interview with first question
            const systemPrompt = `你是一位${currentInterviewer.name}（${currentInterviewer.role}），正在面试一位求职者。

【角色定位】
${currentInterviewer.description}

【考察重点】
${currentInterviewer.focus.join('、')}

【候选人背景】
${state.existingStrengths.join('\n')}

【面试要求】
1. 每次提出一个问题，问题要有针对性
2. 根据候选人回答进行最多两轮深度追问
3. 保持专业但友好的态度
4. 适当加入面试官的状态描述（如：面试官点了点头）

请开始第一个问题。`;

            const response = await DeepSeekService.chat([
                { role: 'system', content: systemPrompt }
            ], state.apiKey, 0.7);

            updateState({
                interviewMessages: [
                    { role: 'assistant', content: response, interviewer: currentInterviewer.role }
                ]
            });

        } catch (error) {
            setError(`面试启动失败: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!userInput.trim()) return;

        const newMessages = [
            ...state.interviewMessages,
            { role: 'user', content: userInput }
        ];

        updateState({ interviewMessages: newMessages });
        setUserInput('');
        setLoading(true);

        try {
            const systemPrompt = `你是${currentInterviewer.name}（${currentInterviewer.role}）。
考察重点：${currentInterviewer.focus.join('、')}

根据候选人的回答，进行适当的追问或提出下一个问题。如果已经问了 3-4 个问题，可以结束这一轮面试，说"感谢您的回答，这一轮面试到此结束。"`;

            const response = await DeepSeekService.chat([
                { role: 'system', content: systemPrompt },
                ...newMessages.map(msg => ({ role: msg.role, content: msg.content }))
            ], state.apiKey, 0.7);

            updateState({
                interviewMessages: [
                    ...newMessages,
                    { role: 'assistant', content: response, interviewer: currentInterviewer.role }
                ]
            });

            // Check if interview stage is complete
            if (response.includes('到此结束') || response.includes('结束这一轮')) {
                // Auto-advance or generate report
                if (state.interviewStage < 3) {
                    setTimeout(() => {
                        updateState({ interviewStage: state.interviewStage + 1 });
                    }, 2000);
                } else {
                    // Generate final report
                    await generateReport();
                }
            }

        } catch (error) {
            setError(`发送失败: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const generateReport = async () => {
        setLoading(true);

        try {
            const reportPrompt = `你是面试评估专家。请根据以下完整面试记录生成评估报告：

【面试记录】
${state.interviewMessages.map(msg =>
                `${msg.role === 'user' ? '候选人' : msg.interviewer}: ${msg.content}`
            ).join('\n\n')}

请生成 JSON 格式的评估报告：
{
  "overallScore": 0-100,
  "dimensionScores": {
    "communication": 0-100,
    "technical": 0-100,
    "experience": 0-100,
    "potential": 0-100
  },
  "strengths": ["优势1", "优势2", "优势3"],
  "weaknesses": ["不足1", "不足2"],
  "gapMap": [
    { "skill": "技能名称", "current": 当前水平0-10, "required": 要求水平0-10 }
  ],
  "blindSpots": ["盲点1", "盲点2"],
  "recommendations": ["建议1", "建议2", "建议3"],
  "summary": "总体评价（2-3句话）"
}`;

            const response = await DeepSeekService.chat([
                { role: 'user', content: reportPrompt }
            ], state.apiKey, 0);

            const report = DeepSeekService.parseJSON(response);
            updateState({ interviewReport: report });

        } catch (error) {
            setError(`报告生成失败: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleGetHint = () => {
        setShowHint(!showHint);
    };

    return React.createElement(
        'div',
        { className: 'fade-in' },
        React.createElement(Navigation, { onBack: () => navigateTo('hero') }),

        React.createElement(
            'h2',
            { className: 'text-4xl font-black text-indigo-deep mb-8' },
            '模拟面试'
        ),

        // Interview Progress
        !isInterviewComplete && React.createElement(
            'div',
            { className: 'mb-8' },
            React.createElement(ProgressBar, {
                progress: ((state.interviewStage + 1) / 4) * 100
            }),
            React.createElement(
                'div',
                { className: 'flex justify-between mt-2' },
                interviewers.map((interviewer, i) =>
                    React.createElement(
                        'div',
                        {
                            key: i,
                            className: `text-center ${i === state.interviewStage ? 'opacity-100' : 'opacity-40'
                                }`
                        },
                        React.createElement('div', { className: 'text-2xl mb-1' }, interviewer.avatar),
                        React.createElement('div', {
                            className: `text-xs font-semibold ${i === state.interviewStage ? 'text-indigo-deep' : 'text-gray-500'
                                }`
                        }, interviewer.name)
                    )
                )
            )
        ),

        // Main Layout
        React.createElement(
            'div',
            { className: 'grid grid-cols-1 lg:grid-cols-4 gap-6' },

            // Sidebar
            !isInterviewComplete && React.createElement(
                'div',
                { className: 'lg:col-span-1' },
                React.createElement(
                    BentoCard,
                    { hover: false },
                    React.createElement('h3', { className: 'font-bold text-indigo-deep mb-4' },
                        currentInterviewer.name
                    ),
                    React.createElement('p', { className: 'text-sm text-gray-600 mb-4' },
                        currentInterviewer.description
                    ),
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('div', { className: 'text-sm font-semibold mb-2' }, '考察重点：'),
                        React.createElement('ul', { className: 'space-y-1' },
                            currentInterviewer.focus.map((item, i) =>
                                React.createElement('li', {
                                    key: i,
                                    className: 'text-xs text-gray-600'
                                }, `• ${item}`)
                            )
                        )
                    ),
                    React.createElement('hr', { className: 'my-4' }),
                    React.createElement(Button, {
                        onClick: handleGetHint,
                        variant: 'secondary',
                        className: 'w-full text-sm'
                    }, showHint ? '隐藏提示' : '💡 压力求助'),
                    showHint && React.createElement('div', {
                        className: 'mt-3 p-3 bg-yellow-50 rounded-lg text-xs text-gray-700'
                    }, '提示：使用 STAR 法则回答问题，保持真诚和自信。')
                )
            ),

            // Main Content
            React.createElement(
                'div',
                { className: `${isInterviewComplete ? 'lg:col-span-4' : 'lg:col-span-3'}` },

                isInterviewComplete ? React.createElement(InterviewReport, {
                    report: state.interviewReport
                }) :
                    !isInterviewActive ? React.createElement(
                        BentoCard,
                        { hover: false },
                        React.createElement(EmptyState, {
                            title: '准备开始面试',
                            description: `即将与${currentInterviewer.name}进行面试，请做好准备。`,
                            action: React.createElement(Button, {
                                onClick: handleStartInterview,
                                loading: loading
                            }, '开始面试')
                        })
                    ) : React.createElement(
                        BentoCard,
                        { hover: false },
                        // Chat Messages
                        React.createElement(
                            'div',
                            { className: 'space-y-4 mb-6 max-h-[500px] overflow-y-auto' },
                            state.interviewMessages.map((msg, i) =>
                                React.createElement(
                                    'div',
                                    {
                                        key: i,
                                        className: `${msg.role === 'user'
                                            ? 'flex justify-end'
                                            : 'flex justify-start'
                                            }`
                                    },
                                    React.createElement(
                                        'div',
                                        {
                                            className: `max-w-[80%] p-4 rounded-lg ${msg.role === 'user'
                                                ? 'bg-indigo-deep text-white'
                                                : 'bg-gray-100 text-gray-800'
                                                }`
                                        },
                                        msg.role === 'assistant' && React.createElement(
                                            'div',
                                            { className: 'text-xs font-semibold mb-2 text-indigo-600' },
                                            msg.interviewer
                                        ),
                                        React.createElement('div', { className: 'text-sm whitespace-pre-wrap' },
                                            msg.content
                                        )
                                    )
                                )
                            )
                        ),

                        // Input Area
                        React.createElement(
                            'div',
                            { className: 'flex gap-3' },
                            React.createElement('input', {
                                type: 'text',
                                value: userInput,
                                onChange: (e) => setUserInput(e.target.value),
                                onKeyPress: (e) => e.key === 'Enter' && handleSendMessage(),
                                className: 'flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep',
                                placeholder: '输入您的回答...',
                                disabled: loading
                            }),
                            React.createElement(Button, {
                                onClick: handleSendMessage,
                                loading: loading
                            }, '发送')
                        ),

                        error && React.createElement('p', {
                            className: 'text-xs text-red-500 mt-2'
                        }, error)
                    )
            )
        )
    );
};

// Interview Report Component
const InterviewReport = ({ report }) => {
    return React.createElement(
        'div',
        { className: 'space-y-6' },

        React.createElement(
            'div',
            { className: 'text-center' },
            React.createElement('h3', { className: 'text-3xl font-black text-indigo-deep mb-2' },
                '面试评估报告'
            ),
            React.createElement('p', { className: 'text-gray-600' }, report.summary)
        ),

        // Overall Score
        React.createElement(
            BentoCard,
            { hover: false, className: 'text-center' },
            React.createElement(ScoreDisplay, {
                score: report.overallScore,
                label: '综合评分'
            }),
            React.createElement(
                'div',
                { className: 'grid grid-cols-2 md:grid-cols-4 gap-4 mt-8' },
                Object.entries(report.dimensionScores).map(([key, value]) => {
                    const labels = {
                        communication: '沟通表达',
                        technical: '技术能力',
                        experience: '项目经验',
                        potential: '发展潜力'
                    };
                    return React.createElement(
                        'div',
                        { key },
                        React.createElement('div', { className: 'text-2xl font-bold text-indigo-deep' }, value),
                        React.createElement('div', { className: 'text-xs text-gray-600 mt-1' }, labels[key])
                    );
                })
            )
        ),

        // Strengths and Weaknesses
        React.createElement(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-2 gap-6' },
            React.createElement(
                GradientCard,
                null,
                React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4' }, '表现优势'),
                React.createElement('ul', { className: 'space-y-2' },
                    report.strengths.map((strength, i) =>
                        React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                            `✓ ${strength}`
                        )
                    )
                )
            ),
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h4', { className: 'font-bold text-red-600 mb-4' }, '待改进项'),
                React.createElement('ul', { className: 'space-y-2' },
                    report.weaknesses.map((weakness, i) =>
                        React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                            `• ${weakness}`
                        )
                    )
                )
            )
        ),

        // Gap Map
        React.createElement(
            BentoCard,
            { hover: false },
            React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4 text-xl' },
                'Gap Map - 差距映射'
            ),
            React.createElement('div', { className: 'space-y-4' },
                report.gapMap.map((gap, i) =>
                    React.createElement(
                        'div',
                        { key: i },
                        React.createElement('div', { className: 'flex justify-between mb-2' },
                            React.createElement('span', { className: 'font-semibold text-sm' }, gap.skill),
                            React.createElement('span', { className: 'text-xs text-gray-600' },
                                `当前 ${gap.current}/10 → 要求 ${gap.required}/10`
                            )
                        ),
                        React.createElement('div', { className: 'relative h-4 bg-gray-200 rounded-full overflow-hidden' },
                            React.createElement('div', {
                                className: 'absolute h-full bg-blue-300',
                                style: { width: `${(gap.current / 10) * 100}%` }
                            }),
                            React.createElement('div', {
                                className: 'absolute h-full bg-blue-600',
                                style: { width: `${(gap.required / 10) * 100}%`, opacity: 0.3 }
                            })
                        )
                    )
                )
            )
        ),

        // Blind Spots
        React.createElement(
            BentoCard,
            { hover: false, className: 'bg-yellow-50' },
            React.createElement('h4', { className: 'font-bold text-yellow-800 mb-4' }, '⚠️ 盲点提醒'),
            React.createElement('ul', { className: 'space-y-2' },
                report.blindSpots.map((spot, i) =>
                    React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                        `• ${spot}`
                    )
                )
            )
        ),

        // Recommendations
        React.createElement(
            BentoCard,
            { hover: false },
            React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4 text-xl' },
                '行为建议'
            ),
            React.createElement('ol', { className: 'space-y-3' },
                report.recommendations.map((rec, i) =>
                    React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                        `${i + 1}. ${rec}`
                    )
                )
            )
        )
    );
};

window.InterviewPage = InterviewPage;
