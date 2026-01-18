const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
// إذا لديك مفتاح OpenAI ضع هنا
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// نقطة نهاية لتحليل البلاغ
app.post('/analyze', async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ reply: 'يرجى إرسال نص البلاغ.' });

    // إذا لم يوجد مفتاح OpenAI استخدم منطق بديل بسيط
    if (!OPENAI_API_KEY) {
        // منطق بديل: ردود ذكية بسيطة
        if (message.includes('حريق')) {
            return res.json({ reply: '🔥 تم رصد بلاغ حريق. يرجى اتباع تعليمات الإخلاء فوراً.' });
        }
        if (message.includes('فيضان')) {
            return res.json({ reply: '🚨 تم رصد بلاغ فيضان. يرجى الصعود للطوابق العليا وقطع الكهرباء.' });
        }
        if (message.includes('غاز')) {
            return res.json({ reply: '😷 تم رصد تسرب غاز. يرجى التهوية وعدم إشعال أي مصدر نار.' });
        }
        // الرد على الأسئلة العامة (لعب، سياحة، رياضة)
        if (/(لعبة|العاب|ببجي|فيفا|كرة|كورة|رياضة|سياحة|مكان سياحي|منتجع|شاطئ|مسبح)/i.test(message)) {
            return res.json({ reply: '🧑‍💻 هذا النظام مخصص للطوارئ، لكن يمكنك البحث عن الألعاب أو الأماكن السياحية عبر الإنترنت. إذا كان لديك بلاغ طارئ يرجى توضيحه.' });
        }
        return res.json({ reply: '⚙️ لم يتم التعرف على نوع البلاغ بدقة. يرجى توضيح الحالة.' });
    }

    // منطق OpenAI الحقيقي
    try {
        const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [
                    { role: 'system', content: 'أنت مساعد طوارئ وطني ذكي. أجب باحترافية وبالعربية الفصحى، وقدم تعليمات دقيقة حسب نوع البلاغ. إذا كان السؤال عن الألعاب أو السياحة أو الرياضة، أجب باحترام ووجه المستخدم للبحث في الإنترنت، ووضح أن النظام للطوارئ.' },
                    { role: 'user', content: message }
                ]
            })
        });
        const data = await response.json();
        const reply = data.choices?.[0]?.message?.content || '⚙️ حدث خطأ أثناء التحليل.';
        res.json({ reply });
    } catch (e) {
        res.json({ reply: '⚙️ حدث خطأ في الاتصال بخدمة الذكاء الاصطناعي.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`AI Emergency Server running on port ${PORT}`);
});
