// import { AutoProcessor, Gemma4ForConditionalGeneration, TextStreamer, env } from "/AI_Platform/node_modules/@huggingface/transformers/dist/transformers.js";
import { AutoProcessor, Gemma4ForConditionalGeneration, TextStreamer, env } from "../../node_modules/@huggingface/transformers/dist/transformers.js";


const modelId = "onnx-community/gemma-4-E2B-it-ONNX";
// const modelId = "/gemma-4-E2B-it-ONNX";
const promptInput = document.querySelector("#prompt-input");
const generateButton = document.querySelector("#generate-button");
const output = document.querySelector("#output");

env.allowLocalModels = false;
// env.allowLocalModels = true;
env.useBrowserCache = true;

const device =
  typeof navigator !== "undefined" && "gpu" in navigator ? "webgpu" : null;

if (!device) {
  output.textContent =
    "Need WebGPU. Please open in Chrome.";
  generateButton.disabled = true;
}

let processorPromise;
let modelPromise;

// Load model and processor
async function loadModel() {
  if (!processorPromise || !modelPromise) {
    const progress = (info) => {
        console.log(info.progress);
    };

    processorPromise = AutoProcessor.from_pretrained(modelId, {
      progress_callback: progress,
    });
    modelPromise = Gemma4ForConditionalGeneration.from_pretrained(modelId, {
      progress_callback: progress,
      device,
      dtype: "q4f16",
    });
  }

  return Promise.all([processorPromise, modelPromise]);
}


async function generate(prompt) {

  try {
    
    const [processor, model] = await loadModel();
    const chat = processor.apply_chat_template(
      [
        // { role: "system", content: "あなたは役立つアシスタントです。簡潔に答えてください。" },
        { role: "user", content: [{ type: "text", text: prompt }] },
      ],
      { enable_thinking: true, add_generation_prompt: true },
    );
    const inputs = await processor(chat, null, null, { add_special_tokens: false });

    // output.textContent = "";
    const outputs = await model.generate({
      ...inputs,
      // max_new_tokens: 512,
      max_new_tokens: 2048,
      do_sample: false,
      streamer: new TextStreamer(processor.tokenizer, {
        skip_prompt: true,
        // skip_special_tokens: true,
        skip_special_tokens: false,
        callback_function: (text) => {
          // write proc if call back is needed
        },
      }),
    });

    // Generate output
    // const outputs = await model.generate({
    //   ...inputs,
    //   max_new_tokens: 512,
    //   do_sample: false,
    //   streamer: new TextStreamer(processor.tokenizer, {
    //     skip_prompt: true,
    //     skip_special_tokens: false,
    //     // callback_function: (text) => { /* Do something with the streamed output */ },
    //   }),
    // });

    // Decode output
    const decoded = processor.batch_decode(
      outputs.slice(null, [inputs.input_ids.dims.at(-1), null]),
      { 
        // skip_special_tokens: true
        skip_special_tokens: false
        },
    );

    return decoded[0];

  } catch (error) {
    console.error(error);
  } finally {
    // write somothing if needed
  }
}

window.generate = generate;
