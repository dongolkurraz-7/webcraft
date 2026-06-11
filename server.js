const express = require('express');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());

const SUPABASE_URL = "https://eifpywcgbhjpwnfuwhkx.supabase.co";
const SUPABASE_KEY = "webcraft_5543557977191aacf91558260b072e57334126eaa9e77a0d8a5cd173ff1c2b51l";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

app.post('/generate-key', async (req, res) => {
    try {
        const { userId, keyName } = req.body;
        if (!userId) {
            return res.status(400).json({ error: "userId is required" });
        }

        const randomBytes = crypto.randomBytes(32).toString('hex');
        const prefix = "sk_live_";
        const fullApiKey = prefix + randomBytes;
        const keyHash = crypto.createHash('sha256').update(fullApiKey, 'utf8').digest('hex');

        const { data, error } = await supabase
            .from('api_keys')
            .insert([
                {
                    user_id: userId,
                    key_prefix: prefix,
                    key_hash: keyHash,
                    name: keyName || "new_key",
                    scopes: ["read"]
                }
            ])
            .select();

        if (error) throw error;

        res.status(201).json({
            message: "Success",
            apiKey: fullApiKey
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
    console.log("Server is perfectly running!");
});
