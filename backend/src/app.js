const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const xss = require('xss'); 
const apiRoutes = require('./routes'); 
const app = express();
const compression = require('compression');
const corsOrigin = process.env.CORS_ORIGIN || 'https://localhost:5173';
const packRoutes = require('./routes/packRoutess');
const voucherRoutes = require('./routes/voucherRoutes');

app.use(helmet());
app.use(compression());
app.use(cors({
  origin: corsOrigin, 
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const xssOptions = {
    whiteList: {},        
    stripIgnoreTag: true, 
    stripIgnoreTagBody: ['script', 'style'] 
};
const myXss = new xss.FilterXSS(xssOptions);

const emailHtmlXss = new xss.FilterXSS({
    whiteList: {
        a: ['href', 'title', 'target', 'class', 'style'],
        b: ['style'],
        blockquote: ['style'],
        br: [],
        div: ['class', 'style', 'align'],
        em: ['style'],
        h1: ['style'],
        h2: ['style'],
        h3: ['style'],
        h4: ['style'],
        hr: ['style'],
        i: ['style'],
        img: ['src', 'alt', 'title', 'width', 'height', 'style'],
        li: ['style'],
        ol: ['style'],
        p: ['class', 'style', 'align'],
        s: ['style'],
        span: ['class', 'style'],
        strong: ['style'],
        table: ['width', 'cellpadding', 'cellspacing', 'border', 'style'],
        tbody: [],
        td: ['align', 'valign', 'width', 'style', 'colspan', 'rowspan'],
        th: ['align', 'valign', 'width', 'style', 'colspan', 'rowspan'],
        thead: [],
        tr: ['style'],
        u: ['style'],
        ul: ['style'],
    },
    css: false,
    stripIgnoreTag: true,
    stripIgnoreTagBody: ['script', 'style'],
});

const cleanData = (data, allowEmailHtmlField = false) => {
    if (!data) return;
    if (typeof data === 'object') {
        for (const key in data) {
            const value = data[key];
            if (typeof value === 'string') {
                data[key] =
                    allowEmailHtmlField && key === 'content'
                        ? emailHtmlXss.process(value)
                        : myXss.process(value);
            } else if (typeof value === 'object') {
                cleanData(value, false);
            }
        }
    }
};

app.use((req, res, next) => {
    const isNewsletterBroadcast = req.method === 'POST' && req.path === '/api/newsletter/broadcast';
    if (req.body) cleanData(req.body, isNewsletterBroadcast);
    if (req.query) cleanData(req.query);
    if (req.params) cleanData(req.params);
    next();
});

app.use('/api', apiRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/vouchers', voucherRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Internal Server Error',
        message: err.message || 'Something broke!' 
    });
});

module.exports = app;