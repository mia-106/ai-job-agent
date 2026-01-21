// Diagnostic Page - 深度诊断模块

const DiagnosticPage = () => {
    const { state, updateState, navigateTo } = useApp();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAddJD = () => {
        updateState({
            jobDescriptions: [...state.jobDescriptions, '']
        });
    };

    const handleRemoveJD = (index) => {
        const newJDs = state.jobDescriptions.filter((_, i) => i !== index);
        updateState({ jobDescriptions: newJDs.length > 0 ? newJDs : [''] });
    };

    const handleJDChange = (index, value) => {
        const newJDs = [...state.jobDescriptions];
        newJDs[index] = value;
        updateState({ jobDescriptions: newJDs });
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            try {
                const text = await PDFService.extractText(file);
                updateState({ resumeFile: file, resumeText: text });
            } catch (error) {
                setError('PDF 解析失败，请重试');
            }
        }
    };

    const handleAnalyze = async () => {
        if (!state.apiKey) {
            setError('请先输入 DeepSeek API Key');
            return;
        }

        const validJDs = state.jobDescriptions.filter(jd => jd.trim());
        if (validJDs.length === 0) {
            setError('请至少输入一个职位描述');
            return;
        }

        if (!state.resumeText && !state.resumeFile) {
            setError('请上传简历 PDF');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Step 1: Industry Profile Analysis
            const profilePrompt = `你是一位资深的职业规划顾问。请分析以下 ${validJDs.length} 个职位描述，提取：
1. 核心高频技能（硬技能）
2. 软素质要求
3. 隐性需求和潜台词

职位描述：
${validJDs.map((jd, i) => `【JD ${i + 1}】\n${jd}`).join('\n\n')}

请以 JSON 格式返回，结构如下：
{
  "coreSkills": ["技能1", "技能2", ...],
  "softSkills": ["素质1", "素质2", ...],
  "hiddenRequirements": ["需求1", "需求2", ...]
}`;

            const profileResponse = await DeepSeekService.chat([
                { role: 'user', content: profilePrompt }
            ], state.apiKey, 0);

            const profile = DeepSeekService.parseJSON(profileResponse);

            // Step 2: Resume Scoring with Weighted System
            const scoringPrompt = `你是一位专业的简历评估专家。请根据以下加权评分体系对简历进行评分：

【评分体系】
- 硬技能匹配度 (权重: 4)
- 项目经验相关性 (权重: 3)
- 综合素质体现 (权重: 2)
- 简历亮点 (权重: 1)

【目标行业画像】
核心技能: ${profile.coreSkills.join(', ')}
软素质: ${profile.softSkills.join(', ')}
隐性需求: ${profile.hiddenRequirements.join(', ')}

【简历内容】
${state.resumeText || '（简历文本提取中）'}

请返回 JSON 格式：
{
  "hardSkills": { "score": 0-10, "feedback": "评价" },
  "projectExperience": { "score": 0-10, "feedback": "评价" },
  "comprehensiveQuality": { "score": 0-10, "feedback": "评价" },
  "highlights": { "score": 0-10, "feedback": "评价" },
  "totalScore": 0-100,
  "strengths": ["优势1", "优势2"],
  "gaps": ["差距1", "差距2"]
}`;

            const scoringResponse = await DeepSeekService.chat([
                { role: 'user', content: scoringPrompt }
            ], state.apiKey, 0);

            const scoring = DeepSeekService.parseJSON(scoringResponse);

            // Step 3: Generate Learning Plan
            const planPrompt = `你是一位学习规划专家。请根据以下信息生成一个原子化的学习计划：

【备战时间】${state.backupDays} 天，每天 ${state.dailyHours} 小时

【需要提升的技能差距】
${scoring.gaps.join('\n')}

【目标技能】
${profile.coreSkills.join(', ')}

请生成一个 4 周的学习计划，每周包含具体的学习任务。返回 JSON 格式：
{
  "weeks": [
    {
      "week": 1,
      "focus": "本周重点",
      "tasks": ["任务1", "任务2", "任务3"],
      "expectedOutcome": "预期成果"
    },
    ...
  ],
  "dailySchedule": "每日建议时间分配"
}`;

            const planResponse = await DeepSeekService.chat([
                { role: 'user', content: planPrompt }
            ], state.apiKey, 0);

            const learningPlan = DeepSeekService.parseJSON(planResponse);

            // Save results
            updateState({
                diagnosticResults: {
                    profile,
                    scoring
                },
                learningPlan,
                existingStrengths: scoring.strengths || []
            });

        } catch (error) {
            setError(`分析失败: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const hasResults = state.diagnosticResults !== null;

    return React.createElement(
        'div',
        { className: 'fade-in' },
        React.createElement(Navigation, { onBack: () => navigateTo('hero') }),

        React.createElement(
            'h2',
            { className: 'text-4xl font-black text-indigo-deep mb-8' },
            '深度诊断'
        ),

        // Main Layout: Sidebar + Content
        React.createElement(
            'div',
            { className: 'grid grid-cols-1 lg:grid-cols-4 gap-6' },

            // Sidebar Configuration
            React.createElement(
                'div',
                { className: 'lg:col-span-1' },
                React.createElement(
                    BentoCard,
                    { hover: false },
                    React.createElement('h3', { className: 'font-bold text-lg mb-4 text-indigo-deep' }, '配置'),

                    // API Key
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('label', { className: 'block text-sm font-semibold mb-2' }, 'API Key'),
                        React.createElement('input', {
                            type: 'password',
                            value: state.apiKey,
                            onChange: (e) => updateState({ apiKey: e.target.value }),
                            className: 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep',
                            placeholder: 'DeepSeek API Key'
                        })
                    ),

                    // Job Descriptions
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('label', { className: 'block text-sm font-semibold mb-2' }, '职位描述 (JD)'),
                        state.jobDescriptions.map((jd, index) =>
                            React.createElement('div', { key: index, className: 'mb-2' },
                                React.createElement('textarea', {
                                    value: jd,
                                    onChange: (e) => handleJDChange(index, e.target.value),
                                    className: 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep text-sm',
                                    rows: 3,
                                    placeholder: `JD ${index + 1}`
                                }),
                                state.jobDescriptions.length > 1 && React.createElement('button', {
                                    onClick: () => handleRemoveJD(index),
                                    className: 'text-xs text-red-500 hover:text-red-700 mt-1'
                                }, '删除')
                            )
                        ),
                        state.jobDescriptions.length < 10 && React.createElement('button', {
                            onClick: handleAddJD,
                            className: 'text-sm text-indigo-deep hover:text-blue-600 font-semibold'
                        }, '+ 添加 JD')
                    ),

                    // Resume Upload
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('label', { className: 'block text-sm font-semibold mb-2' }, '简历 PDF'),
                        React.createElement('input', {
                            type: 'file',
                            accept: 'application/pdf',
                            onChange: handleFileUpload,
                            className: 'w-full text-sm'
                        }),
                        state.resumeFile && React.createElement('p', { className: 'text-xs text-green-600 mt-1' },
                            `已上传: ${state.resumeFile.name}`
                        )
                    ),

                    // Backup Settings
                    React.createElement('div', { className: 'mb-4' },
                        React.createElement('label', { className: 'block text-sm font-semibold mb-2' }, '备战天数'),
                        React.createElement('input', {
                            type: 'number',
                            value: state.backupDays,
                            onChange: (e) => updateState({ backupDays: parseInt(e.target.value) || 30 }),
                            className: 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep',
                            min: 1
                        })
                    ),

                    React.createElement('div', { className: 'mb-6' },
                        React.createElement('label', { className: 'block text-sm font-semibold mb-2' }, '日均时长 (小时)'),
                        React.createElement('input', {
                            type: 'number',
                            value: state.dailyHours,
                            onChange: (e) => updateState({ dailyHours: parseInt(e.target.value) || 2 }),
                            className: 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-deep',
                            min: 0.5,
                            step: 0.5
                        })
                    ),

                    // Analyze Button
                    React.createElement(Button, {
                        onClick: handleAnalyze,
                        loading: loading,
                        className: 'w-full'
                    }, '开始分析'),

                    error && React.createElement('p', { className: 'text-xs text-red-500 mt-2' }, error)
                )
            ),

            // Main Content Area
            React.createElement(
                'div',
                { className: 'lg:col-span-3' },

                loading ? React.createElement(LoadingSpinner) :
                    !hasResults ? React.createElement(EmptyState, {
                        title: '准备开始诊断',
                        description: '请在左侧配置您的 API Key、职位描述和简历，然后点击"开始分析"'
                    }) :
                        React.createElement(DiagnosticResults, {
                            results: state.diagnosticResults,
                            learningPlan: state.learningPlan
                        })
            )
        )
    );
};

// Diagnostic Results Display Component
const DiagnosticResults = ({ results, learningPlan }) => {
    const { profile, scoring } = results;

    return React.createElement(
        'div',
        { className: 'space-y-6' },

        // Score Display
        React.createElement(
            BentoCard,
            { hover: false, className: 'text-center' },
            React.createElement('h3', { className: 'text-xl font-bold mb-6 text-indigo-deep' }, '综合评分'),
            React.createElement(ScoreDisplay, {
                score: scoring.totalScore,
                label: '总分 (满分 100)'
            }),
            React.createElement('div', { className: 'grid grid-cols-2 md:grid-cols-4 gap-4 mt-8' },
                React.createElement('div', null,
                    React.createElement('div', { className: 'text-2xl font-bold text-blue-600' },
                        (scoring.hardSkills.score * 4).toFixed(0)
                    ),
                    React.createElement('div', { className: 'text-xs text-gray-600 mt-1' }, '硬技能 (×4)')
                ),
                React.createElement('div', null,
                    React.createElement('div', { className: 'text-2xl font-bold text-purple-600' },
                        (scoring.projectExperience.score * 3).toFixed(0)
                    ),
                    React.createElement('div', { className: 'text-xs text-gray-600 mt-1' }, '项目经验 (×3)')
                ),
                React.createElement('div', null,
                    React.createElement('div', { className: 'text-2xl font-bold text-pink-600' },
                        (scoring.comprehensiveQuality.score * 2).toFixed(0)
                    ),
                    React.createElement('div', { className: 'text-xs text-gray-600 mt-1' }, '综合素质 (×2)')
                ),
                React.createElement('div', null,
                    React.createElement('div', { className: 'text-2xl font-bold text-red-600' },
                        scoring.highlights.score
                    ),
                    React.createElement('div', { className: 'text-xs text-gray-600 mt-1' }, '亮点 (×1)')
                )
            )
        ),

        // Three Column Layout: Profile, Strengths, Gaps
        React.createElement(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-3 gap-6' },

            // Industry Profile
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4' }, '行业画像'),
                React.createElement('div', { className: 'space-y-3' },
                    React.createElement('div', null,
                        React.createElement('div', { className: 'text-sm font-semibold text-gray-700 mb-1' }, '核心技能'),
                        React.createElement('div', { className: 'text-sm text-gray-600' },
                            profile.coreSkills.join('、')
                        )
                    ),
                    React.createElement('div', null,
                        React.createElement('div', { className: 'text-sm font-semibold text-gray-700 mb-1' }, '软素质'),
                        React.createElement('div', { className: 'text-sm text-gray-600' },
                            profile.softSkills.join('、')
                        )
                    ),
                    React.createElement('div', null,
                        React.createElement('div', { className: 'text-sm font-semibold text-gray-700 mb-1' }, '隐性需求'),
                        React.createElement('div', { className: 'text-sm text-gray-600' },
                            profile.hiddenRequirements.join('、')
                        )
                    )
                )
            ),

            // Strengths
            React.createElement(
                GradientCard,
                null,
                React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4' }, '已有优势'),
                React.createElement('ul', { className: 'space-y-2' },
                    scoring.strengths.map((strength, i) =>
                        React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                            `• ${strength}`
                        )
                    )
                )
            ),

            // Gaps
            React.createElement(
                BentoCard,
                { hover: false },
                React.createElement('h4', { className: 'font-bold text-red-600 mb-4' }, '待提升项'),
                React.createElement('ul', { className: 'space-y-2' },
                    scoring.gaps.map((gap, i) =>
                        React.createElement('li', { key: i, className: 'text-sm text-gray-700' },
                            `• ${gap}`
                        )
                    )
                )
            )
        ),

        // Learning Plan
        learningPlan && React.createElement(
            BentoCard,
            { hover: false },
            React.createElement('h4', { className: 'font-bold text-indigo-deep mb-4 text-xl' }, '学习计划'),
            React.createElement('div', { className: 'mb-4 text-sm text-gray-600' },
                learningPlan.dailySchedule
            ),
            React.createElement('div', { className: 'space-y-4' },
                learningPlan.weeks.map((week, i) =>
                    React.createElement('div', { key: i, className: 'border-l-4 border-indigo-deep pl-4' },
                        React.createElement('div', { className: 'font-bold text-indigo-deep mb-2' },
                            `第 ${week.week} 周: ${week.focus}`
                        ),
                        React.createElement('ul', { className: 'space-y-1 mb-2' },
                            week.tasks.map((task, j) =>
                                React.createElement('li', { key: j, className: 'text-sm text-gray-700' },
                                    `• ${task}`
                                )
                            )
                        ),
                        React.createElement('div', { className: 'text-sm text-gray-600 italic' },
                            `预期成果: ${week.expectedOutcome}`
                        )
                    )
                )
            )
        )
    );
};

window.DiagnosticPage = DiagnosticPage;
