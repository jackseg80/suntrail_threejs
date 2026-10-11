import base from '../../../eslint.config.mjs';
export default base.map(config=>config.files?.includes('src/**/*.ts') ? {...config,files:['lab/**/*.ts']} : config);
