// 路径处理模块
const path = require('path');
// vue 文件加载插件
const { VueLoaderPlugin } = require('vue-loader');
// html 文件生成插件
const HtmlWebpackPlugin = require('html-webpack-plugin');
// 打包体积分析插件
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = {
    // 构建模式：生产环境会自动压缩优化
    mode: 'production',
    // 入口文件
    entry: './src/main.ts',
    // 输出配置
    output: {
        path: path.resolve(__dirname, 'dist'), // 输出目录
        filename: 'bundle.js', // 输出文件名
        clean: true // 每次构建前清理 dist 目录
    },
    // 模块解析配置
    resolve: {
        extensions: ['.ts', '.js', '.vue'], // 支持的文件后缀
        alias: {
            '@': path.resolve(__dirname, 'src') // 路径别名
        }
    },
    // 模块加载规则
    module: {
        rules: [
            { test: /\.vue$/, loader: 'vue-loader' }, // 处理 .vue 文件
            { test: /\.ts$/, loader: 'ts-loader', options: { appendTsSuffixTo: [/\.vue$/] } }, // 处理 .ts 文件，支持在 .vue 中写 ts
            { test: /\.css$/, use: ['style-loader', 'css-loader'] }, // 处理 css 文件
            {
                test: /\.(png|jpe?g|gif|svg)$/i,
                type: 'asset', // webpack 5 内置 asset module
                parser: {
                    dataUrlCondition: {
                        maxSize: 10 * 1024 // 小于 10kb 的图片转 base64
                    }
                },
                generator: {
                    filename: 'img/[name].[contenthash:8][ext]' // 输出文件名带 hash
                }
            },
            {
                test: /\.(png|jpe?g|gif)$/i,
                use: [
                    {
                        loader: 'image-webpack-loader',
                        options: {
                            mozjpeg: { progressive: true, quality: 70 },
                            optipng: { enabled: true },
                            pngquant: { quality: [0.65, 0.9], speed: 4 },
                            gifsicle: { interlaced: false },
                            webp: { quality: 75 }
                        }
                    }
                ],
                enforce: 'pre' // 优先处理图片压缩
            }
        ]
    },
    // 外部依赖配置：这些库通过 CDN 引入，不打包进 bundle
    externals: {
        vue: 'Vue', // 对应 window.Vue
        'vue-router': 'VueRouter', // 对应 window.VueRouter
        echarts: 'echarts',
        moment: 'moment',
        'lodash-es': '_'
    },
    // 插件配置
    plugins: [
        new VueLoaderPlugin(), // 解析 .vue 文件
        new HtmlWebpackPlugin({
            template: './public/index.html', // html 模板
            inject: 'body', // 脚本注入到 body
            cdnScripts: [
                // vue 3 CDN
                'https://cdn.jsdelivr.net/npm/vue@3.5.17/dist/vue.global.prod.js',
                // vue-router 4 CDN
                'https://cdn.jsdelivr.net/npm/vue-router@4.5.1/dist/vue-router.global.prod.js',
                // echarts CDN
                'https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js',
                // moment CDN
                'https://cdn.jsdelivr.net/npm/moment@2.30.1/min/moment.min.js',
                // lodash-es CDN
                'https://cdn.jsdelivr.net/npm/lodash-es@4.17.21/lodash.min.js'
            ]
        }),
        // 仅在 ANALYZE 环境变量为 true 时启用打包分析
        ...(process.env.ANALYZE ? [new BundleAnalyzerPlugin()] : [])
    ],
    // 开发服务器配置
    devServer: {
        static: { directory: path.join(__dirname, 'public') }, // 静态资源目录
        hot: true, // 启用热更新
        port: 8080, // 端口
        open: true // 自动打开浏览器
    }
};
