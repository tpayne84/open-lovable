<div align="center">

# Open Lovable

Chat with AI to build React apps instantly.

<img src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbmZtaHFleGRsMTNlaWNydGdianI4NGQ4dHhyZjB0d2VkcjRyeXBucCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ZFVLWMa6dVskQX0qu1/giphy.gif" alt="Open Lovable Demo" width="100%"/>

</div>

## Setup

1. **Clone & Install**
```bash
git clone https://github.com/mendableai/open-lovable.git
cd open-lovable
npm install
```

2. **Add `.env.local`**
```env
# Required
E2B_API_KEY=your_e2b_api_key  # Get from https://e2b.dev (Sandboxes)
FIRECRAWL_API_KEY=your_firecrawl_api_key  # Get from https://firecrawl.dev (Web scraping)

# Optional (need at least one AI provider)
ANTHROPIC_API_KEY=your_anthropic_api_key  # Get from https://console.anthropic.com
OPENAI_API_KEY=your_openai_api_key  # Get from https://platform.openai.com (GPT-4o, etc.)
GROQ_API_KEY=your_groq_api_key  # Get from https://console.groq.com (Llama, Mixtral, etc.)
```

### Using OpenRouter (Optional)

You can use [OpenRouter](https://openrouter.ai/) to access a wide variety of models through a single, OpenAI-compatible API.

1.  Create an [OpenRouter API key](https://openrouter.ai/keys).
2.  Add the following to your `.env.local` file:

    ```env
    # To use OpenRouter, set both of these variables
    OPENROUTER_API_KEY=your_openrouter_api_key_here
    OPENAI_BASE_URL=https://openrouter.ai/api/v1

    # Optional: Add attribution to your app on OpenRouter leaderboards
    OPENROUTER_APP_URL=https://your-site.example.com
    OPENROUTER_APP_NAME=Open Lovable (Self-Hosted)
    ```

    When these variables are present, the app will automatically route OpenAI-compatible requests through OpenRouter.

3. **Run**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)  

## License

MIT