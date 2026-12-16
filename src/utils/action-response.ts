function actionSuccess(message: string) {
  return { success: true, message };
}

function actionError(message: string) {
  return { success: false, message };
}

export { actionSuccess, actionError };
