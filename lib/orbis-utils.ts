//import { OrbisDB } from "@useorbis/db-sdk";
import axios from "axios";

// const orbisdb = new OrbisDB({
//     ceramic: {
//         gateway: process.env.NEXT_PUBLIC_CERAMIC_URL || ''
//     },
//     nodes: [
//         {
//             gateway: process.env.NEXT_PUBLIC_ORBIS_NODE_URL || '',
//             env: process.env.NEXT_PUBLIC_ORBIS_ENV || ''
//         }
//     ]
//   })

//   const data = {
//     contexts: {
//         plurality: process.env.NEXT_PUBLIC_PLURALITY_CONTEXT,
//     },
//     models: {
//         test_model: process.env.NEXT_PUBLIC_TEST_MODEL,
//         profile_type_model: process.env.NEXT_PUBLIC_PROFILE_TYPE_MODEL
//     }
// }
  
//   export async function selectProfileType1(stream_id: string) {
//     try {
//         let selectStatement = await orbisdb.select().from(data.models.profile_type_model || '')
//         .where({
//             stream_id: stream_id
//         })
//         .context(process.env.NEXT_PUBLIC_PLURALITY_CONTEXT || '');
//         // const query = selectStatement.build()
//         // console.log("Query that will be run", query)
//         const result= await selectStatement.run();
//         // console.log("Result", result)
//         // console.log(result);
//         // columns: Array<string>
//         // rows: Array<T | Record<string, any>>
//         const { columns, rows } = result
//         // console.log({ columns, rows });
//         return { columns, rows };
//     }
//     catch (error) {
//       console.log("Error", error)
//     }
//   }


  export async function selectProfileType(stream_id: string) {
    const apiUrl = `${process.env.NEXT_PUBLIC_DASHBOARD_API}/orbis-map/profile-types/${stream_id}`
    const result = await axios.get(apiUrl)
    // console.log("Data asd", result, result.data.data)
    return {profileTypeData: result.data.data}
}