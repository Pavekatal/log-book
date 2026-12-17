import {
  DayForPost,
  DaysType,
  ResponseTask,
} from '@/src/shared-types/sharedTypes';
import axios, { AxiosResponse } from 'axios';
import { API_URL } from '../constants';
import { id } from 'date-fns/locale';
import { error } from 'console';

export const getDays = async (): Promise<DaysType[]> => {
  return await axios(API_URL + '/api/days')
    .then((res) => {
      return res.data;
    })
    .catch((error) => {
      console.log('error: ', error);
      throw error;
    });
};

export const postDay = async (data: DayForPost): Promise<DaysType> => {
  return axios
    .post<DaysType>(API_URL + '/api/days', data)
    .then((res: AxiosResponse<DaysType>) => {
      console.log(res.data);
      return res.data;
    })
    .catch((error) => {
      console.error(error);
      throw error;
    });
};

export const deleteDay = async (
  idDay: string,
): Promise<{ success: boolean }> => {
  return await axios
    .delete(API_URL + `/api/days/${idDay}`)
    .then((res) => {
      console.log(res.data);
      return res.data;
    })
    .catch((error) => {
      console.log(error);
      throw error;
    });
};
