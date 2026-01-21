// Hero Page - Landing page with three feature cards

const HeroPage = () => {
    const { navigateTo } = useApp();

    const features = [
        {
            number: '01',
            title: '深度诊断',
            description: '聚合分析多个 JD，提取核心技能与隐性需求，生成个性化学习计划',
            page: 'diagnostic',
            gradient: 'from-blue-500 to-purple-500'
        },
        {
            number: '02',
            title: '简历重铸',
            description: '基于 STAR 结构与镜像匹配原则，AI 教练助你打造完美简历',
            page: 'refinement',
            gradient: 'from-purple-500 to-pink-500'
        },
        {
            number: '03',
            title: '模拟面试',
            description: '四阶段角色扮演，从 TA 到 HRBP，全方位提升面试表现',
            page: 'interview',
            gradient: 'from-pink-500 to-red-500'
        }
    ];

    return React.createElement(
        'div',
        { className: 'fade-in' },
        // Hero Section
        React.createElement(
            'div',
            { className: 'text-center mb-16 py-12' },
            React.createElement(
                'h1',
                { className: 'text-7xl font-black mb-6' },
                React.createElement(
                    'span',
                    { className: 'text-indigo-deep' },
                    'Build Your Future'
                ),
                React.createElement('br'),
                React.createElement(
                    'span',
                    { className: 'gradient-text' },
                    'without Limits'
                )
            ),
            React.createElement(
                'p',
                { className: 'text-xl text-gray-600 font-medium' },
                '智感工作室 - AI 求职全生命周期助手'
            )
        ),

        // Feature Cards Grid
        React.createElement(
            'div',
            { className: 'grid grid-cols-1 md:grid-cols-3 gap-8' },
            features.map((feature, index) =>
                React.createElement(
                    BentoCard,
                    {
                        key: index,
                        onClick: () => navigateTo(feature.page),
                        className: 'relative overflow-hidden'
                    },
                    React.createElement(
                        'div',
                        { className: 'relative z-10' },
                        React.createElement(
                            'div',
                            { className: `text-6xl font-black mb-4 bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent` },
                            feature.number
                        ),
                        React.createElement(
                            'h3',
                            { className: 'text-2xl font-bold text-indigo-deep mb-3' },
                            feature.title
                        ),
                        React.createElement(
                            'p',
                            { className: 'text-gray-600 leading-relaxed' },
                            feature.description
                        ),
                        React.createElement(
                            'div',
                            { className: 'mt-6 flex items-center text-indigo-deep font-semibold' },
                            '开始使用 →'
                        )
                    )
                )
            )
        ),

        // Footer Info
        React.createElement(
            'div',
            { className: 'mt-16 text-center' },
            React.createElement(
                BentoCard,
                { hover: false, className: 'bg-gradient-to-r from-blue-50 to-pink-50' },
                React.createElement(
                    'p',
                    { className: 'text-sm text-gray-600' },
                    '所有数据均存储在本地浏览器中，确保您的隐私安全'
                )
            )
        )
    );
};

window.HeroPage = HeroPage;
