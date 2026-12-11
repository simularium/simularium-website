import { isString } from "lodash";
import queryString from "query-string";

import {
    URL_PARAM_KEY_FILE_NAME,
    URL_PARAM_KEY_USER_URL,
    USER_TRAJ_REDIRECTS,
    URL_PARAM_KEY_TIME,
} from "../constants";

const googleDriveUrlRegEx =
    /(?:drive.google\.com\/file\/d\/)(.*)(?=\/)|(?:drive.google\.com\/file\/d\/)(.*)/g;
const googleDriveUrlExcludingIdRegEx = /(drive.google\.com\/file\/d\/)(?=.*)/g;

export const urlCheck = (urlToCheck: any): string => {
    if (typeof urlToCheck !== "string") {
        return "";
    }
    /**
     * RegEx: https://regexr.com/5pkui, forked from https://regexr.com/39p0t
     * I had to modify the original to allow s3 buckets which have multiple `.letters-letters.` in them
     * and I made the http(s) required
     */
    const regEx =
        /(https?:\/\/)([\w\-]){0,200}(\.[a-zA-Z][^\-])([\/\w]*)*\/?\??([^\n\r]*)?([^\n\r]*)/g;
    if (regEx.test(urlToCheck)) {
        return urlToCheck;
    }
    return "";
};

export const isGoogleDriveUrl = (url: string) => /google.com/g.test(url);

export const getGoogleDriveFileId = (
    googleDriveUrl: string,
    id?: string | (string | null)[] | null
): string | undefined => {
    // already checked it was a google url before entering this function.
    if (id && isString(id)) {
        /**
         * if the url is formatted "https://drive.google.com/uc?export=download&id=1HH5KBpH7QAiwqw-qfm0_tfkTO3XC8afR"
         * the url params will have an id. This is less common case since this is not the url that you get from
         * selecting "share" on google drive
         **/
        return id;
    } else {
        // will match drive.google.com/file/d/1HH5KBpH7QAiwqw-qfm0_tfkTO3XC8afR
        // regEx example: https://regexr.com/612ch
        const driveUrlWithIdMatch = googleDriveUrl.match(googleDriveUrlRegEx);

        if (driveUrlWithIdMatch && driveUrlWithIdMatch[0]) {
            const driveUrlWithId = driveUrlWithIdMatch[0];
            // will remove everything but the id
            const id = driveUrlWithId.replace(
                googleDriveUrlExcludingIdRegEx,
                ""
            );
            return id;
        }
    }
};

export const getFileIdFromUrl = (
    url: string,
    idParam?: string | (string | null)[] | null
) => {
    if (isGoogleDriveUrl(url)) {
        return getGoogleDriveFileId(url, idParam);
    } else {
        // ex) "mysite.com/myTraj.simularium?dl=0" -> "myTraj.simularium"
        const urlSplit = url.split("/");
        return urlSplit[urlSplit.length - 1].split("?")[0];
    }
};

export const getRedirectUrl = (url: string, fileName: string | undefined) => {
    if (url && fileName && USER_TRAJ_REDIRECTS.includes(url)) {
        // ex) simularium.allencell.org/viewer?trajFileName=endocytosis.simularium
        return `${location.origin}${location.pathname}?${URL_PARAM_KEY_FILE_NAME}=${fileName}`;
    } else {
        return "";
    }
};

export const getGoogleApiUrl = (id: string) => {
    return `https://www.googleapis.com/drive/v2/files/${id}?alt=media&key=${
        import.meta.env.VITE_GOOGLE_API_KEY
    }`;
};

export const getUserTrajectoryUrl = (url: string, fileId?: string) => {
    if (isGoogleDriveUrl(url) && fileId) {
        return getGoogleApiUrl(fileId);
    } else {
        return url.replace("dropbox.com", "dl.dropboxusercontent.com");
    }
};

export const isOnlineTrajectory = (url: string) => {
    return (
        url.includes(URL_PARAM_KEY_USER_URL) ||
        url.includes(URL_PARAM_KEY_FILE_NAME)
    );
};

export const hasUrlParamsSettings = () => {
    const urlSettings = [URL_PARAM_KEY_TIME];
    const parsed = queryString.parse(location.search);
    for (let index = 0; index < urlSettings.length; index++) {
        const paramName = urlSettings[index];
        if (parsed[paramName] !== undefined) {
            return true;
        }
    }
    return false;
};

export const editUrlParams = (
    url: string,
    value: string,
    paramKey: string
): string => {
    // this returns a new url as a string, does not change current url shown in browser
    const currentUrl = new URL(url);
    const params = new URLSearchParams(currentUrl.search);
    params.set(paramKey, value);
    currentUrl.search = params.toString();
    return currentUrl.toString();
};

export const clearBrowserUrlParams = () => {
    // Removes the query string from the current URL shown in the browser
    // ex) https://mysite.com/path?city=seattle -> https://mysite.com/path
    history.replaceState({}, "", `${location.origin}${location.pathname}`);
};

export const getUrlParamValue = (url: string, param: string) => {
    const urlObj = new URL(url);
    const params = new URLSearchParams(urlObj.search);
    return params.get(param);
};
