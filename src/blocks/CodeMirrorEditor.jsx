import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";

export default function CodeMirrorEditor({ value, onChange }) {
  return <CodeMirror value={value} extensions={[python()]} onChange={onChange} />;
}
