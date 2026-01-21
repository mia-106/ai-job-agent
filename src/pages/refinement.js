// Refinement Page - 简历重铸模块 (4-step wizard)

const RefinementPage = () => {
    const { state, updateState, navigateTo } = useApp();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const currentStep = state.refinementStep;

    const nextStep = () => {
        if (currentStep < 4) {
            updateState({ refinementStep: currentStep + 1 });
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            updateState({ refinementStep: currentStep - 1 });
        }
    };

    return React.createElement(
        'div',
        { className: 'fade-in' },
        React.createElement(Navigation, { onBack: () => navigateTo('hero') }),

        React.createElement(
            'h2',
            { className: 'text-4xl font-black text-indigo-deep mb-8' },
            '简历重铸'
        ),

        // Progress Bar
        React.createElement(
            'div',
            { className: 'mb-8' },
            React.createElement(ProgressBar, { progress: (currentStep / 4) * 100 }),
            React.createElement(
                'div',
                { className: 'flex justify-between mt-2 text-sm font-semibold' },
                ['确认优势', '新增成果', '内容重写', '交付中心'].map((label, i) =>
                    React.createElement(
                        'span',
                        {
                            key: i,
                            className: i + 1 === currentStep ? 'text-indigo-deep' : 'text-gray-400'
                        },
                        `${i + 1}. ${label}`
                    )
                )
            )
        ),

        // Step Content
        currentStep === 1 && React.createElement(Step1ConfirmStrengths, { nextStep, setError }),
        currentStep === 2 && React.createElement(Step2NewAchievements, { nextStep, prevStep }),
        currentStep === 3 && React.createElement(Step3Rewrite, { nextStep, prevStep, setLoading, setError }),
        currentStep === 4 && React.createElement(Step4Delivery, { prevStep }),

        error && React.createElement(
            'div',
            { className: 'mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm' },
            error
        )
    );
};

// Step 1: Confirm AI-extracted strengths
const Step1ConfirmStrengths = ({ nextStep, setError }) => {
    const { state } = useApp();

    const hasStrengths = state.existingStrengths && state.existingStrengths.length > 0;

    return React.createElement(
        BentoCard,
        { hover: false },
        React.createElement('h3', { className: 'text-2xl font-bold text-indigo-deep mb-4' },
            '第一步：确认已有优势'
        ),
        React.createElement('p', { className: 'text-gray-600 mb-6' },
            '以下是从诊断报告中提取的您的优势，请确认后进入下一步。'
        ),

        hasStrengths ? React.createElement(
            'div',
            { className: 'space-y-3 mb-6' },
            state.existingStrengths.map((strength, i) =>
                React.createElement(
                    'div',
                    { key: i, className: 'p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg' },
                    React.createElement('div', { className: 'font-semibold text-indigo-deep' },
                        `优势 ${i + 1}`
                    ),
                    React.createElement('div', { className: 'text-gray-700 mt-1' }, strength)
                )
            )
        ) : React.createElement(EmptyState, {
            title: '暂无诊断数据',
            description: '请先完成"深度诊断"模块以提取您的优势',
            action: React.createElement(Button, {
                onClick: () => setError('请先完成深度诊断')
            }, '返回诊断')
        }),

        hasStrengths && React.createElement(
            'div',
            { className: 'flex justify-end' },
            React.createElement(Button, { onClick: nextStep }, '确认并继续 →')
        )
    );
};

// Step 2: Input new achievements
const Step2NewAchievements = ({ nextStep, prevStep }) => {
    const { state, updateState } = useApp();

    return React.createElement(
        BentoCard,
        { hover: false },
        React.createElement('h3', { className: 'text-2xl font-bold text-indigo-deep mb-4' },
            '第二步：输入新增成果'
        ),
        React.createElement('p', { className: 'text-gray-600 mb-6' },
            '根据学习计划，您新掌握了哪些技能或完成了哪些项目？请详细描述。'
        ),

        React.createElement('textarea', {
            value: state.newAchievements,
            onChange: (e) => updateState({ newAchievements: e.target.value }),
            className: 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep',
            rows: 10,
            placeholder: '例如：\n- 完成了 React 项目实战，开发了一个电商网站\n- 学习了 TypeScript，并重构了之前的项目\n- 获得了 AWS 认证\n...'
        }),

        React.createElement(
            'div',
            { className: 'flex justify-between mt-6' },
            React.createElement(Button, { onClick: prevStep, variant: 'secondary' }, '← 上一步'),
            React.createElement(Button, {
                onClick: nextStep,
                disabled: !state.newAchievements.trim()
            }, '继续 →')
        )
    );
};

// Step 3: AI Rewrite with Coach
const Step3Rewrite = ({ nextStep, prevStep, setLoading, setError }) => {
    const { state, updateState } = useApp();
    const [activeSection, setActiveSection] = useState('summary');
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);

    const sections = [
        { id: 'basicInfo', label: '基本信息' },
        { id: 'summary', label: '个人总结' },
        { id: 'experience', label: '工作经历' },
        { id: 'skills', label: '技能清单' }
    ];

    const handleGenerateRewrite = async () => {
        if (!state.apiKey) {
            setError('请先在诊断模块配置 API Key');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Generate rewritten resume based on STAR principles
            const prompt = `你是一位资深的简历优化专家。请根据以下原则重写简历：

【六大核心原则】
1. 镜像匹配：与目标 JD 高度对齐
2. 数字化成果：用数据说话
3. STAR 结构：Situation, Task, Action, Result
4. 强动词驱动：以行动动词开头
5. 去废话：删除空洞表述
6. 倒金字塔：重要信息前置

【已有优势】
${state.existingStrengths.join('\n')}

【新增成果】
${state.newAchievements}

【原简历内容】
${state.resumeText || '（请基于已有优势和新增成果生成）'}

请分别重写以下四个部分，返回 JSON 格式：
{
  "basicInfo": "姓名、联系方式等基本信息（简洁专业）",
  "summary": "个人总结（3-4 句话，突出核心竞争力）",
  "experience": "工作经历（使用 STAR 结构，每条以强动词开头，包含量化成果）",
  "skills": "技能清单（按重要性排序，与 JD 镜像匹配）"
}`;

            const response = await DeepSeekService.chat([
                { role: 'user', content: prompt }
            ], state.apiKey, 0);

            const rewritten = DeepSeekService.parseJSON(response);

            updateState({ refinedResume: rewritten });
            setLoading(false);

        } catch (error) {
            setError(`重写失败: ${error.message}`);
            setLoading(false);
        }
    };

    const handleCoachChat = async () => {
        if (!chatInput.trim() || !state.apiKey) return;

        setChatLoading(true);

        try {
            const messages = [
                ...state.coachConversation,
                { role: 'user', content: chatInput }
            ];

            const systemPrompt = `你是一位专业的简历教练。用户正在优化简历的"${sections.find(s => s.id === activeSection)?.label}"部分。
当前内容：
${state.refinedResume[activeSection]}

请提供具体的修改建议，遵循 STAR 结构和强动词原则。`;

            const response = await DeepSeekService.chat([
                { role: 'system', content: systemPrompt },
                ...messages
            ], state.apiKey, 0.7);

            const newConversation = [
                ...messages,
                { role: 'assistant', content: response }
            ];

            updateState({ coachConversation: newConversation });
            setChatInput('');

        } catch (error) {
            setError(`对话失败: ${error.message}`);
        } finally {
            setChatLoading(false);
        }
    };

    const hasContent = state.refinedResume.summary || state.refinedResume.experience;

    return React.createElement(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-3 gap-6' },

        // Main Content Area
        React.createElement(
            'div',
            { className: 'lg:col-span-2' },
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h3', { className: 'text-2xl font-bold text-indigo-deep mb-4' },
                    '第三步：内容重写'
                ),

                !hasContent ? React.createElement(
                    'div',
                    null,
                    React.createElement('p', { className: 'text-gray-600 mb-6' },
                        'AI 将基于您的优势和新成果，按照 STAR 结构重写简历。'
                    ),
                    React.createElement(Button, { onClick: handleGenerateRewrite, loading: setLoading },
                        '生成重写内容'
                    )
                ) : React.createElement(
                    'div',
                    null,
                    // Section Tabs
                    React.createElement(
                        'div',
                        { className: 'flex gap-2 mb-6 border-b' },
                        sections.map(section =>
                            React.createElement(
                                'button',
                                {
                                    key: section.id,
                                    onClick: () => setActiveSection(section.id),
                                    className: `px-4 py-2 font-semibold transition-colors ${activeSection === section.id
                                            ? 'text-indigo-deep border-b-2 border-indigo-deep'
                                            : 'text-gray-500 hover:text-gray-700'
                                        }`
                                },
                                section.label
                            )
                        )
                    ),

                    // Section Content
                    React.createElement('div', { className: 'bg-gray-50 p-6 rounded-lg mb-4 min-h-[300px]' },
                        React.createElement('pre', {
                            className: 'whitespace-pre-wrap font-sans text-sm text-gray-800'
                        }, state.refinedResume[activeSection] || '（暂无内容）')
                    ),

                    React.createElement(
                        'div',
                        { className: 'flex justify-between' },
                        React.createElement(Button, { onClick: prevStep, variant: 'secondary' }, '← 上一步'),
                        React.createElement(Button, { onClick: nextStep }, '进入交付中心 →')
                    )
                )
            )
        ),

        // Coach Sidebar
        hasContent && React.createElement(
            'div',
            { className: 'lg:col-span-1' },
            React.createElement(
                BentoCard,
                { hover: false, className: 'h-full' },
                React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4' },
                    '简历教练'
                ),
                React.createElement('p', { className: 'text-xs text-gray-600 mb-4' },
                    `正在优化：${sections.find(s => s.id === activeSection)?.label}`
                ),

                // Chat Messages
                React.createElement(
                    'div',
                    { className: 'space-y-3 mb-4 max-h-[400px] overflow-y-auto' },
                    state.coachConversation.length === 0 ? React.createElement(
                        'p',
                        { className: 'text-sm text-gray-500 italic' },
                        '向教练提问，获取优化建议...'
                    ) : state.coachConversation.map((msg, i) =>
                        React.createElement(
                            'div',
                            {
                                key: i,
                                className: `p-3 rounded-lg text-sm ${msg.role === 'user'
                                        ? 'bg-indigo-100 text-indigo-900 ml-4'
                                        : 'bg-gray-100 text-gray-800 mr-4'
                                    }`
                            },
                            msg.content
                        )
                    )
                ),

                // Chat Input
                React.createElement(
                    'div',
                    { className: 'flex gap-2' },
                    React.createElement('input', {
                        type: 'text',
                        value: chatInput,
                        onChange: (e) => setChatInput(e.target.value),
                        onKeyPress: (e) => e.key === 'Enter' && handleCoachChat(),
                        className: 'flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-deep',
                        placeholder: '输入问题...',
                        disabled: chatLoading
                    }),
                    React.createElement(Button, {
                        onClick: handleCoachChat,
                        loading: chatLoading,
                        className: 'px-4 py-2'
                    }, '发送')
                )
            )
        )
    );
};

// Step 4: Delivery Center
const Step4Delivery = ({ prevStep }) => {
    const { state, updateState } = useApp();
    const [markdown, setMarkdown] = useState('');

    useEffect(() => {
        // Generate markdown from refined resume
        const md = `# 个人简历

## 基本信息
${state.refinedResume.basicInfo}

## 个人总结
${state.refinedResume.summary}

## 工作经历
${state.refinedResume.experience}

## 技能清单
${state.refinedResume.skills}
`;
        setMarkdown(md);
    }, [state.refinedResume]);

    const handleDownload = () => {
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resume.md';
        a.click();
        URL.revokeObjectURL(url);
    };

    return React.createElement(
        'div',
        { className: 'grid grid-cols-1 lg:grid-cols-2 gap-6' },

        // Markdown Editor
        React.createElement(
            'div',
            null,
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h3', { className: 'text-xl font-bold text-indigo-deep mb-4' },
                    'Markdown 源码'
                ),
                React.createElement('textarea', {
                    value: markdown,
                    onChange: (e) => setMarkdown(e.target.value),
                    className: 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep font-mono text-sm',
                    rows: 20
                }),
                React.createElement(
                    'div',
                    { className: 'flex gap-3 mt-4' },
                    React.createElement(Button, { onClick: prevStep, variant: 'secondary' }, '← 上一步'),
                    React.createElement(Button, { onClick: handleDownload }, '下载 Markdown')
                )
            )
        ),

        // A4 Preview
        React.createElement(
            'div',
            null,
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h3', { className: 'text-xl font-bold text-indigo-deep mb-4' },
                    'A4 预览'
                ),
                React.createElement(
                    'div',
                    { className: 'a4-preview overflow-auto max-h-[600px]' },
                    React.createElement('div', {
                        dangerouslySetInnerHTML: {
                            __html: markdown
                                .replace(/^# (.+)$/gm, '<h1 style="font-size: 24px; font-weight: bold; margin-bottom: 16px;">$1</h1>')
                                .replace(/^## (.+)$/gm, '<h2 style="font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 12px; color: #1E1B4B;">$2</h2>')
                                .replace(/\n\n/g, '<p style="margin-bottom: 12px;"></p>')
                        }
                    })
                ),
                React.createElement(
                    'p',
                    { className: 'text-xs text-gray-500 mt-4 text-center' },
                    '提示：使用浏览器打印功能（Ctrl+P）可导出为 PDF'
                )
            )
        )
    );
};

window.RefinementPage = RefinementPage;
