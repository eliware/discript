# Values and Command Composition

Discript commands must return structured values.

Scripts can set command results to variables and use those variables as inputs to later commands. The language may also support pipelines for passing one result directly into a second operation.

Operation results must expose success state and an exit code so scripts can branch on failures without stopping immediately. Scripts must also support an explicit stop with a chosen exit code.
