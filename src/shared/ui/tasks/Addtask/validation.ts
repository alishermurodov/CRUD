import * as yup from "yup";

export const validationSchema = yup.object({
    todo: yup.string().required("Поле обязательное"),
    userId: yup.string().required("Поле обязательное"),
});
