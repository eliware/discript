import runBrokerOutput from "../broker-output.mjs";

export default function runBrokerScript(source, options, stdout) {
  return runBrokerOutput(source, options, stdout, "script");
}
