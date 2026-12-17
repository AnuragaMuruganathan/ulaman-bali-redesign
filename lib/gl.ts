/* Run `use` once the program has finished linking, without making the page wait for the driver. */
export function whenLinked(gl: WebGLRenderingContext, program: WebGLProgram, use: () => void) {
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  let id = 0;
  const check = () => {
    if (!ext || gl.isContextLost() || gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) { id = 0; use(); } else id = window.setTimeout(check, 30);
  };
  check();
  return () => clearTimeout(id);
}
