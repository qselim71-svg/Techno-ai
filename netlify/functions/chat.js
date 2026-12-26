exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { message } = JSON.parse(event.body);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 200,
        body: JSON.stringify({ reply: "Xəta: Netlify-da GEMINI_API_KEY tapılmadı." })
      };
    }

    const p1 = "https://";
    const p2 = "generativelanguage";
    const p3 = ".googleapis.com";
    const p4 = "/v1beta/models/gemini-2.5-flash:generateContent?key=";
    const url = p1 + p2 + p3 + p4 + apiKey.trim();

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return {
        statusCode: 200,
        body: JSON.stringify({ reply: "Google API Xətası: " + data.error.message })
      };
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Bağışlayın, cavab yaradıla bilmədi.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply })
    };
  } catch (error) {
    return {
      statusCode: 200,
      body: JSON.stringify({ reply: "Texniki xəta: " + error.message })
    };
  }
};
