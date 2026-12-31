// Ví dụ hiện như một đoạn chat: người nói bên trái, người đáp bên phải.
export default function ExampleBubbles({ examples }: { examples: string[] }) {
  return (
    <ul className="space-y-3">
      {examples.map((ex, i) => (
        <li
          key={ex}
          className={`w-fit max-w-[88%] rounded-bubble border-2 border-ink px-4 py-2.5 ${
            i % 2 ? "ml-auto rounded-br-none bg-sticker-green" : "rounded-bl-none bg-white"
          }`}
        >
          {ex}
        </li>
      ))}
    </ul>
  );
}
