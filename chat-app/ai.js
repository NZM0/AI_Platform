import { AutoProcessor, Gemma4ForConditionalGeneration, TextStreamer, env } from "../../node_modules/@huggingface/transformers/dist/transformers.js";


const modelId = "onnx-community/gemma-4-E2B-it-ONNX";

const promptInput = document.querySelector("#prompt");
const generateButton = document.querySelector("#send-btn");
const output = document.querySelector("#output");

env.allowLocalModels = false;
env.useBrowserCache = true;

const device =
  typeof navigator !== "undefined" && "gpu" in navigator ? "webgpu" : null;

if (!device) {
    alert("Need WebGPU. Please open with Chrome.")
}

let processor = null;
let model = null;
let loadingPromise = null;

async function initModel() {

    if (processor && model) {
        return;
    }

    if (loadingPromise) {
        return loadingPromise;
    }

    loadingPromise = (async () => {

        const progress = info => {
            console.log(info.progress);
        };

        processor = await AutoProcessor.from_pretrained(
            modelId,
            {
                progress_callback: progress,
            }
        );

        model =
            await Gemma4ForConditionalGeneration.from_pretrained(
                modelId,
                {
                    progress_callback: progress,
                    device,
                    dtype: "q4f16",
                }
            );

    })();

    return loadingPromise;

}

// async function loadModel() {
// 
//     const progress = (info) => {
//         console.log(info.progress);
//     }
// 
//     let processorPromise = AutoProcessor.from_pretrained(modelId, {
//         progress_callback: progress, 
//     });
// 
//     let modelPromise = Gemma4ForConditionalGeneration.from_pretrained(modelId, {
//         progress_callback: progress, 
//         device, 
//         dtype: "q4f16", 
//     });
// 
//     return Promise.all([processorPromise, modelPromise]);
// }

export async function generate(messages) {

    await initModel();

    const history = [

        {
            role: "system",
            content: "..."
        },

        ...messages.map(msg => ({

            role: msg.role,

            content: [
                {
                    type: "text",
                    text: msg.content,
                }
            ]

        }))

    ];

    const chat =
        processor.apply_chat_template(
            history,
            {
                enable_thinking: false,
                add_generation_prompt: true,
            }
        );

    const inputs =
        await processor(
            chat,
            null,
            null,
            {
                add_special_tokens: false,
            }
        );

    const outputs =
        await model.generate({

            ...inputs,

            max_new_tokens: 2048,

            do_sample: false,

            streamer: new TextStreamer(
                processor.tokenizer,
                {
                    skip_prompt: true,
                    skip_special_tokens: true,
                }
            )

        });

    const decoded =
        processor.batch_decode(

            outputs.slice(
                null,
                [
                    inputs.input_ids.dims.at(-1),
                    null
                ]
            ),

            {
                skip_special_tokens: true
            }

        );

    return decoded[0];

}

// export async function generate(prompt) {
//     try {
//         const [processor, model] = await loadModel();
//         const chat = processor.apply_chat_template(
//             [
//                 { role: "system", content: "..."}, 
//                 { role: "user", content: [{ type: "text", text: prompt}]}
//             ], 
//             {
//                 enable_thinking: false, 
//                 add_generation_prompt: true
//             }
//         );
// 
//         const inputs = await processor(
//             chat, null, null, { add_special_tokens: false }
//         );
// 
//         const outputs = await model.generate({
//             ...inputs, 
//             max_new_tokens: 2048, 
//             do_sample: false, 
//             streamer: new TextStreamer(processor.tokenizer, {
//                 skip_prompt: true, 
//                 skip_special_tokens: true, 
//                 callback_function: (text) => {
//                     // 
//                 }
//             }), 
//         });
// 
//         const decoded = processor.batch_decode(
//             outputs.slice(null, [inputs.input_ids.dims.at(-1), null]), 
//             {
//                 skip_special_tokens: true, 
//             }, 
//         );
//         console.log(decoded[0]);
// 
//         return decoded[0];
// 
//     } catch (error) {
//         console.error(error);
//     } finally {
//         // 
//     }
// }

// window.generate = generate;
