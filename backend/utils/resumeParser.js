const { PDFParse } = require("pdf-parse");

const parseResume = async (buffer) => {
  const parser = new PDFParse({
    data: buffer
  });

  try {
    const result = await parser.getText();

    return result.text;
  } finally {
    await parser.destroy();
  }
};

module.exports = parseResume;