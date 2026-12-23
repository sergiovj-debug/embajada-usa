<?php

namespace Database\Seeders;

use App\Models\ConsularRegistration;
use App\Models\UsCity;
use App\Models\UsCounty;
use App\Models\UsState;
use App\Models\VeCity;
use App\Models\VeState;
use Illuminate\Database\Seeder;

class GeoCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $usCatalog = [
            ['AL', 'Alabama', 'Southeast', [
                'Jefferson County' => ['Birmingham', 'Hoover', 'Vestavia Hills'],
                'Madison County' => ['Huntsville', 'Madison'],
                'Mobile County' => ['Mobile'],
                'Montgomery County' => ['Montgomery'],
                'Tuscaloosa County' => ['Tuscaloosa'],
            ]],
            ['AK', 'Alaska', 'West', [
                'Anchorage Municipality' => ['Anchorage'],
                'Fairbanks North Star Borough' => ['Fairbanks'],
                'Juneau City and Borough' => ['Juneau'],
            ]],
            ['AZ', 'Arizona', 'Southwest', [
                'Maricopa County' => ['Phoenix', 'Mesa', 'Chandler', 'Scottsdale', 'Gilbert', 'Glendale', 'Tempe', 'Peoria'],
                'Pima County' => ['Tucson', 'Marana', 'Oro Valley'],
                'Yavapai County' => ['Prescott', 'Sedona'],
                'Coconino County' => ['Flagstaff'],
            ]],
            ['AR', 'Arkansas', 'South Central', [
                'Pulaski County' => ['Little Rock', 'North Little Rock'],
                'Benton County' => ['Bentonville', 'Rogers'],
                'Washington County' => ['Fayetteville', 'Springdale'],
            ]],
            ['CA', 'California', 'West', [
                'Los Angeles County' => ['Los Angeles', 'Long Beach', 'Glendale', 'Santa Clarita', 'Pasadena', 'Torrance', 'Burbank', 'Santa Monica', 'Downey', 'West Covina'],
                'San Diego County' => ['San Diego', 'Chula Vista', 'Oceanside', 'Escondido', 'Carlsbad'],
                'Orange County' => ['Anaheim', 'Santa Ana', 'Irvine', 'Huntington Beach', 'Garden Grove', 'Fullerton', 'Costa Mesa'],
                'Santa Clara County' => ['San Jose', 'Sunnyvale', 'Santa Clara', 'Mountain View', 'Palo Alto'],
                'San Francisco County' => ['San Francisco'],
                'Alameda County' => ['Oakland', 'Fremont', 'Hayward', 'Berkeley', 'Livermore'],
                'Sacramento County' => ['Sacramento', 'Elk Grove', 'Folsom'],
                'Riverside County' => ['Riverside', 'Moreno Valley', 'Corona', 'Murrieta', 'Temecula'],
                'San Bernardino County' => ['San Bernardino', 'Fontana', 'Rancho Cucamonga', 'Ontario'],
                'Fresno County' => ['Fresno', 'Clovis'],
                'Contra Costa County' => ['Concord', 'Richmond', 'Walnut Creek'],
                'San Mateo County' => ['Daly City', 'San Mateo', 'Redwood City'],
                'Ventura County' => ['Oxnard', 'Thousand Oaks', 'Simi Valley'],
            ]],
            ['CO', 'Colorado', 'West', [
                'Denver County' => ['Denver'],
                'Arapahoe County' => ['Aurora', 'Centennial', 'Littleton'],
                'El Paso County' => ['Colorado Springs'],
                'Jefferson County' => ['Lakewood', 'Arvada', 'Westminster'],
                'Boulder County' => ['Boulder', 'Longmont'],
                'Larimer County' => ['Fort Collins', 'Loveland'],
                'Douglas County' => ['Parker', 'Castle Rock', 'Highlands Ranch'],
            ]],
            ['CT', 'Connecticut', 'Northeast', [
                'Fairfield County' => ['Bridgeport', 'Stamford', 'Norwalk', 'Danbury', 'Greenwich'],
                'Hartford County' => ['Hartford', 'New Britain', 'West Hartford'],
                'New Haven County' => ['New Haven', 'Waterbury', 'Milford'],
            ]],
            ['DE', 'Delaware', 'Mid-Atlantic', [
                'New Castle County' => ['Wilmington', 'Newark'],
                'Kent County' => ['Dover'],
                'Sussex County' => ['Lewes', 'Rehoboth Beach'],
            ]],
            ['DC', 'District of Columbia', 'Capital Region (HQ)', [
                'District of Columbia' => ['Washington'],
            ]],
            ['FL', 'Florida', 'Southeast', [
                'Miami-Dade County' => ['Miami', 'Doral', 'Hialeah', 'Miami Beach', 'Coral Gables', 'Kendall', 'Aventura', 'Homestead', 'Cutler Bay', 'Miami Gardens', 'Miami Lakes', 'Sunny Isles Beach', 'Pinecrest', 'Sweetwater', 'Key Biscayne'],
                'Broward County' => ['Fort Lauderdale', 'Weston', 'Pembroke Pines', 'Hollywood', 'Miramar', 'Coral Springs', 'Pompano Beach', 'Davie', 'Plantation', 'Sunrise', 'Tamarac', 'Deerfield Beach', 'Coconut Creek', 'Parkland', 'Hallandale Beach'],
                'Palm Beach County' => ['West Palm Beach', 'Boca Raton', 'Boynton Beach', 'Delray Beach', 'Wellington', 'Jupiter', 'Palm Beach Gardens', 'Lake Worth Beach', 'Royal Palm Beach'],
                'Orange County' => ['Orlando', 'Winter Park', 'Apopka', 'Ocoee', 'Winter Garden', 'Lake Nona'],
                'Osceola County' => ['Kissimmee', 'St. Cloud', 'Celebration'],
                'Seminole County' => ['Sanford', 'Altamonte Springs', 'Oviedo', 'Lake Mary'],
                'Hillsborough County' => ['Tampa', 'Brandon', 'Riverview', 'Plant City', 'Temple Terrace'],
                'Pinellas County' => ['St. Petersburg', 'Clearwater', 'Largo', 'Palm Harbor'],
                'Duval County' => ['Jacksonville', 'Jacksonville Beach'],
                'Lee County' => ['Fort Myers', 'Cape Coral', 'Bonita Springs', 'Estero'],
                'Collier County' => ['Naples', 'Immokalee', 'Marco Island'],
                'Sarasota County' => ['Sarasota', 'Venice', 'North Port'],
                'Polk County' => ['Lakeland', 'Winter Haven', 'Davenport'],
                'Brevard County' => ['Melbourne', 'Palm Bay', 'Titusville', 'Cocoa'],
                'Volusia County' => ['Daytona Beach', 'Deltona', 'Port Orange'],
                'Alachua County' => ['Gainesville'],
                'Leon County' => ['Tallahassee'],
                'Manatee County' => ['Bradenton', 'Lakewood Ranch'],
                'St. Lucie County' => ['Port St. Lucie', 'Fort Pierce'],
                'Pasco County' => ['Wesley Chapel', 'New Port Richey'],
            ]],
            ['GA', 'Georgia', 'Southeast', [
                'Fulton County' => ['Atlanta', 'Sandy Springs', 'Roswell', 'Alpharetta', 'Johns Creek', 'Milton'],
                'Gwinnett County' => ['Lawrenceville', 'Duluth', 'Norcross', 'Suwanee', 'Buford', 'Lilburn'],
                'Cobb County' => ['Marietta', 'Smyrna', 'Kennesaw', 'Acworth'],
                'DeKalb County' => ['Decatur', 'Dunwoody', 'Brookhaven', 'Chamblee'],
                'Chatham County' => ['Savannah'],
                'Richmond County' => ['Augusta'],
                'Forsyth County' => ['Cumming'],
            ]],
            ['HI', 'Hawaii', 'West', [
                'Honolulu County' => ['Honolulu', 'Pearl City', 'Kailua'],
                'Maui County' => ['Kahului', 'Kihei'],
                'Hawaii County' => ['Hilo', 'Kailua-Kona'],
            ]],
            ['ID', 'Idaho', 'West', [
                'Ada County' => ['Boise', 'Meridian', 'Eagle'],
                'Canyon County' => ['Nampa', 'Caldwell'],
                'Bonneville County' => ['Idaho Falls'],
            ]],
            ['IL', 'Illinois', 'Midwest', [
                'Cook County' => ['Chicago', 'Evanston', 'Skokie', 'Schaumburg', 'Arlington Heights', 'Cicero', 'Oak Park'],
                'DuPage County' => ['Naperville', 'Wheaton', 'Downers Grove', 'Elmhurst'],
                'Lake County' => ['Waukegan', 'Buffalo Grove', 'Vernon Hills'],
                'Will County' => ['Joliet', 'Bolingbrook', 'Plainfield'],
                'Kane County' => ['Aurora', 'Elgin'],
                'Sangamon County' => ['Springfield'],
            ]],
            ['IN', 'Indiana', 'Midwest', [
                'Marion County' => ['Indianapolis'],
                'Hamilton County' => ['Carmel', 'Fishers', 'Noblesville', 'Westfield'],
                'Allen County' => ['Fort Wayne'],
                'Lake County' => ['Hammond', 'Gary', 'Crown Point'],
                'St. Joseph County' => ['South Bend'],
            ]],
            ['IA', 'Iowa', 'Midwest', [
                'Polk County' => ['Des Moines', 'West Des Moines', 'Ankeny'],
                'Linn County' => ['Cedar Rapids'],
                'Scott County' => ['Davenport'],
            ]],
            ['KS', 'Kansas', 'Midwest', [
                'Johnson County' => ['Overland Park', 'Olathe', 'Shawnee', 'Lenexa'],
                'Sedgwick County' => ['Wichita'],
                'Wyandotte County' => ['Kansas City'],
                'Shawnee County' => ['Topeka'],
            ]],
            ['KY', 'Kentucky', 'Southeast', [
                'Jefferson County' => ['Louisville'],
                'Fayette County' => ['Lexington'],
                'Kenton County' => ['Covington'],
            ]],
            ['LA', 'Louisiana', 'South Central', [
                'Orleans Parish' => ['New Orleans'],
                'Jefferson Parish' => ['Metairie', 'Kenner'],
                'East Baton Rouge Parish' => ['Baton Rouge'],
                'Lafayette Parish' => ['Lafayette'],
                'Caddo Parish' => ['Shreveport'],
            ]],
            ['ME', 'Maine', 'Northeast', [
                'Cumberland County' => ['Portland', 'South Portland'],
                'Penobscot County' => ['Bangor'],
                'Kennebec County' => ['Augusta'],
            ]],
            ['MD', 'Maryland', 'Mid-Atlantic', [
                'Montgomery County' => ['Rockville', 'Bethesda', 'Silver Spring', 'Gaithersburg', 'Germantown', 'Potomac'],
                'Prince George\'s County' => ['Hyattsville', 'College Park', 'Bowie', 'Laurel', 'Greenbelt'],
                'Baltimore City' => ['Baltimore'],
                'Baltimore County' => ['Towson', 'Catonsville', 'Owings Mills'],
                'Anne Arundel County' => ['Annapolis', 'Glen Burnie', 'Severn'],
                'Howard County' => ['Columbia', 'Ellicott City'],
                'Frederick County' => ['Frederick'],
            ]],
            ['MA', 'Massachusetts', 'Northeast', [
                'Suffolk County' => ['Boston', 'Revere', 'Chelsea'],
                'Middlesex County' => ['Cambridge', 'Lowell', 'Somerville', 'Framingham', 'Newton', 'Waltham', 'Medford'],
                'Worcester County' => ['Worcester'],
                'Essex County' => ['Lynn', 'Lawrence', 'Salem'],
                'Norfolk County' => ['Quincy', 'Brookline'],
                'Hampden County' => ['Springfield'],
            ]],
            ['MI', 'Michigan', 'Midwest', [
                'Wayne County' => ['Detroit', 'Dearborn', 'Livonia'],
                'Oakland County' => ['Troy', 'Novi', 'Royal Oak', 'Farmington Hills', 'Rochester Hills'],
                'Macomb County' => ['Warren', 'Sterling Heights'],
                'Washtenaw County' => ['Ann Arbor'],
                'Kent County' => ['Grand Rapids'],
                'Ingham County' => ['Lansing'],
            ]],
            ['MN', 'Minnesota', 'Midwest', [
                'Hennepin County' => ['Minneapolis', 'Bloomington', 'Plymouth', 'Eden Prairie'],
                'Ramsey County' => ['Saint Paul'],
                'Dakota County' => ['Eagan', 'Burnsville', 'Lakeville'],
                'Olmsted County' => ['Rochester'],
            ]],
            ['MS', 'Mississippi', 'Southeast', [
                'Hinds County' => ['Jackson'],
                'Harrison County' => ['Gulfport', 'Biloxi'],
                'DeSoto County' => ['Southaven'],
            ]],
            ['MO', 'Missouri', 'Midwest', [
                'Jackson County' => ['Kansas City', 'Independence', 'Lee\'s Summit'],
                'St. Louis City' => ['St. Louis'],
                'St. Louis County' => ['Chesterfield', 'Florissant', 'Clayton'],
                'Greene County' => ['Springfield'],
                'Boone County' => ['Columbia'],
            ]],
            ['MT', 'Montana', 'West', [
                'Yellowstone County' => ['Billings'],
                'Missoula County' => ['Missoula'],
                'Gallatin County' => ['Bozeman'],
                'Lewis and Clark County' => ['Helena'],
            ]],
            ['NE', 'Nebraska', 'Midwest', [
                'Douglas County' => ['Omaha'],
                'Lancaster County' => ['Lincoln'],
            ]],
            ['NV', 'Nevada', 'West', [
                'Clark County' => ['Las Vegas', 'Henderson', 'North Las Vegas', 'Summerlin'],
                'Washoe County' => ['Reno', 'Sparks'],
                'Carson City' => ['Carson City'],
            ]],
            ['NH', 'New Hampshire', 'Northeast', [
                'Hillsborough County' => ['Manchester', 'Nashua'],
                'Merrimack County' => ['Concord'],
                'Rockingham County' => ['Portsmouth', 'Derry'],
            ]],
            ['NJ', 'New Jersey', 'Northeast', [
                'Hudson County' => ['Jersey City', 'Hoboken', 'Union City', 'North Bergen', 'West New York', 'Bayonne'],
                'Bergen County' => ['Hackensack', 'Fort Lee', 'Paramus', 'Teaneck', 'Englewood'],
                'Essex County' => ['Newark', 'Montclair', 'Bloomfield'],
                'Union County' => ['Elizabeth', 'Union', 'Plainfield'],
                'Middlesex County' => ['Edison', 'New Brunswick', 'Woodbridge', 'Perth Amboy'],
                'Passaic County' => ['Paterson', 'Clifton', 'Passaic'],
                'Morris County' => ['Morristown', 'Parsippany'],
                'Mercer County' => ['Trenton', 'Princeton'],
                'Camden County' => ['Camden', 'Cherry Hill'],
            ]],
            ['NM', 'New Mexico', 'Southwest', [
                'Bernalillo County' => ['Albuquerque'],
                'Santa Fe County' => ['Santa Fe'],
                'Dona Ana County' => ['Las Cruces'],
            ]],
            ['NY', 'New York', 'Northeast', [
                'New York County (Manhattan)' => ['New York', 'Manhattan'],
                'Queens County' => ['Queens', 'Astoria', 'Jackson Heights', 'Flushing', 'Forest Hills'],
                'Kings County (Brooklyn)' => ['Brooklyn'],
                'Bronx County' => ['Bronx'],
                'Richmond County (Staten Island)' => ['Staten Island'],
                'Westchester County' => ['Yonkers', 'New Rochelle', 'White Plains', 'Mount Vernon'],
                'Nassau County' => ['Hempstead', 'Long Beach', 'Garden City'],
                'Suffolk County' => ['Huntington', 'Islip', 'Smithtown'],
                'Erie County' => ['Buffalo', 'Amherst'],
                'Monroe County' => ['Rochester'],
                'Albany County' => ['Albany'],
                'Onondaga County' => ['Syracuse'],
            ]],
            ['NC', 'North Carolina', 'Southeast', [
                'Mecklenburg County' => ['Charlotte', 'Matthews', 'Huntersville'],
                'Wake County' => ['Raleigh', 'Cary', 'Apex', 'Wake Forest'],
                'Durham County' => ['Durham'],
                'Guilford County' => ['Greensboro', 'High Point'],
                'Forsyth County' => ['Winston-Salem'],
                'New Hanover County' => ['Wilmington'],
                'Buncombe County' => ['Asheville'],
            ]],
            ['ND', 'North Dakota', 'Midwest', [
                'Cass County' => ['Fargo'],
                'Burleigh County' => ['Bismarck'],
            ]],
            ['OH', 'Ohio', 'Midwest', [
                'Franklin County' => ['Columbus', 'Dublin', 'Westerville', 'Grove City'],
                'Cuyahoga County' => ['Cleveland', 'Parma', 'Lakewood'],
                'Hamilton County' => ['Cincinnati'],
                'Montgomery County' => ['Dayton'],
                'Summit County' => ['Akron'],
                'Lucas County' => ['Toledo'],
            ]],
            ['OK', 'Oklahoma', 'South Central', [
                'Oklahoma County' => ['Oklahoma City', 'Edmond'],
                'Tulsa County' => ['Tulsa', 'Broken Arrow'],
                'Cleveland County' => ['Norman'],
            ]],
            ['OR', 'Oregon', 'West', [
                'Multnomah County' => ['Portland', 'Gresham'],
                'Washington County' => ['Beaverton', 'Hillsboro', 'Tigard'],
                'Lane County' => ['Eugene'],
                'Marion County' => ['Salem'],
                'Deschutes County' => ['Bend'],
            ]],
            ['PA', 'Pennsylvania', 'Mid-Atlantic', [
                'Philadelphia County' => ['Philadelphia'],
                'Allegheny County' => ['Pittsburgh'],
                'Montgomery County' => ['Norristown', 'King of Prussia', 'Lansdale'],
                'Bucks County' => ['Bensalem', 'Levittown'],
                'Lehigh County' => ['Allentown'],
                'Lancaster County' => ['Lancaster'],
                'Dauphin County' => ['Harrisburg'],
                'Chester County' => ['West Chester'],
            ]],
            ['PR', 'Puerto Rico', 'Caribbean Territory', [
                'San Juan Municipio' => ['San Juan'],
                'Bayamón Municipio' => ['Bayamón'],
                'Carolina Municipio' => ['Carolina'],
                'Guaynabo Municipio' => ['Guaynabo'],
                'Ponce Municipio' => ['Ponce'],
                'Caguas Municipio' => ['Caguas'],
                'Mayagüez Municipio' => ['Mayagüez'],
            ]],
            ['RI', 'Rhode Island', 'Northeast', [
                'Providence County' => ['Providence', 'Cranston', 'Pawtucket'],
                'Kent County' => ['Warwick'],
                'Newport County' => ['Newport'],
            ]],
            ['SC', 'South Carolina', 'Southeast', [
                'Charleston County' => ['Charleston', 'Mount Pleasant', 'North Charleston'],
                'Greenville County' => ['Greenville', 'Greer'],
                'Richland County' => ['Columbia'],
                'Horry County' => ['Myrtle Beach'],
            ]],
            ['SD', 'South Dakota', 'Midwest', [
                'Minnehaha County' => ['Sioux Falls'],
                'Pennington County' => ['Rapid City'],
                'Hughes County' => ['Pierre'],
            ]],
            ['TN', 'Tennessee', 'Southeast', [
                'Davidson County' => ['Nashville'],
                'Shelby County' => ['Memphis', 'Germantown'],
                'Knox County' => ['Knoxville'],
                'Hamilton County' => ['Chattanooga'],
                'Williamson County' => ['Franklin', 'Brentwood'],
                'Rutherford County' => ['Murfreesboro'],
            ]],
            ['TX', 'Texas', 'South Central', [
                'Harris County' => ['Houston', 'Katy', 'Pasadena', 'Cypress', 'Spring', 'Humble', 'Baytown'],
                'Fort Bend County' => ['Sugar Land', 'Missouri City', 'Richmond', 'Rosenberg', 'Fulshear'],
                'Montgomery County' => ['The Woodlands', 'Conroe'],
                'Dallas County' => ['Dallas', 'Irving', 'Garland', 'Grand Prairie', 'Mesquite', 'Richardson', 'Carrollton'],
                'Collin County' => ['Plano', 'Frisco', 'McKinney', 'Allen'],
                'Tarrant County' => ['Fort Worth', 'Arlington', 'Grapevine', 'Keller', 'Southlake'],
                'Denton County' => ['Denton', 'Lewisville', 'Flower Mound'],
                'Travis County' => ['Austin', 'Pflugerville'],
                'Williamson County' => ['Round Rock', 'Cedar Park', 'Georgetown'],
                'Bexar County' => ['San Antonio'],
                'El Paso County' => ['El Paso'],
                'Hidalgo County' => ['McAllen', 'Edinburg', 'Mission'],
                'Brazoria County' => ['Pearland', 'Alvin'],
                'Galveston County' => ['League City', 'Galveston'],
                'Nueces County' => ['Corpus Christi'],
                'Lubbock County' => ['Lubbock'],
            ]],
            ['UT', 'Utah', 'West', [
                'Salt Lake County' => ['Salt Lake City', 'West Valley City', 'Sandy', 'West Jordan', 'Draper', 'South Jordan'],
                'Utah County' => ['Provo', 'Orem', 'Lehi', 'Saratoga Springs'],
                'Davis County' => ['Layton', 'Bountiful'],
                'Weber County' => ['Ogden'],
                'Washington County' => ['St. George'],
            ]],
            ['VT', 'Vermont', 'Northeast', [
                'Chittenden County' => ['Burlington', 'South Burlington'],
                'Washington County' => ['Montpelier'],
            ]],
            ['VA', 'Virginia', 'Mid-Atlantic', [
                'Fairfax County' => ['Fairfax', 'Reston', 'Herndon', 'Vienna', 'McLean', 'Springfield', 'Tysons', 'Annandale', 'Falls Church'],
                'Arlington County' => ['Arlington'],
                'Alexandria City' => ['Alexandria'],
                'Loudoun County' => ['Ashburn', 'Leesburg', 'Sterling'],
                'Prince William County' => ['Woodbridge', 'Manassas', 'Gainesville'],
                'Virginia Beach City' => ['Virginia Beach'],
                'Norfolk City' => ['Norfolk'],
                'Richmond City' => ['Richmond'],
                'Henrico County' => ['Glen Allen', 'Short Pump'],
                'Albemarle County' => ['Charlottesville'],
            ]],
            ['WA', 'Washington', 'West', [
                'King County' => ['Seattle', 'Bellevue', 'Kent', 'Renton', 'Redmond', 'Kirkland', 'Federal Way'],
                'Pierce County' => ['Tacoma', 'Puyallup'],
                'Snohomish County' => ['Everett', 'Lynnwood', 'Bothell'],
                'Spokane County' => ['Spokane'],
                'Clark County' => ['Vancouver'],
                'Thurston County' => ['Olympia'],
            ]],
            ['WV', 'West Virginia', 'Mid-Atlantic', [
                'Kanawha County' => ['Charleston'],
                'Cabell County' => ['Huntington'],
                'Monongalia County' => ['Morgantown'],
            ]],
            ['WI', 'Wisconsin', 'Midwest', [
                'Milwaukee County' => ['Milwaukee', 'Wauwatosa'],
                'Dane County' => ['Madison'],
                'Brown County' => ['Green Bay'],
                'Waukesha County' => ['Waukesha', 'Brookfield'],
            ]],
            ['WY', 'Wyoming', 'West', [
                'Laramie County' => ['Cheyenne'],
                'Natrona County' => ['Casper'],
                'Teton County' => ['Jackson'],
            ]],
        ];

        foreach ($usCatalog as [$code, $name, $region, $counties]) {
            $state = UsState::updateOrCreate(
                ['code' => $code],
                ['name' => $name, 'region' => $region]
            );

            foreach ($counties as $countyName => $cities) {
                $county = UsCounty::firstOrCreate([
                    'us_state_id' => $state->id,
                    'name' => $countyName,
                ]);

                foreach ($cities as $cityName) {
                    UsCity::updateOrCreate(
                        ['us_state_id' => $state->id, 'name' => $cityName],
                        ['us_county_id' => $county->id]
                    );
                }
            }
        }

        $veCatalog = [
            ['VE-X', 'Amazonas', ['Puerto Ayacucho', 'San Fernando de Atabapo', 'Maroa']],
            ['VE-B', 'Anzoátegui', ['Barcelona', 'Puerto La Cruz', 'Lechería', 'Guanta', 'El Tigre', 'Anaco', 'Cantaura', 'Píritu']],
            ['VE-C', 'Apure', ['San Fernando de Apure', 'Guasdualito', 'Achaguas', 'Biruaca']],
            ['VE-D', 'Aragua', ['Maracay', 'Turmero', 'La Victoria', 'Cagua', 'Villa de Cura', 'El Limón', 'Palo Negro', 'Colonia Tovar']],
            ['VE-E', 'Barinas', ['Barinas', 'Socopó', 'Barinitas', 'Santa Bárbara']],
            ['VE-F', 'Bolívar', ['Ciudad Guayana', 'Puerto Ordaz', 'San Félix', 'Ciudad Bolívar', 'Upata', 'Santa Elena de Uairén', 'Caicara del Orinoco']],
            ['VE-G', 'Carabobo', ['Valencia', 'Naguanagua', 'San Diego', 'Guacara', 'Puerto Cabello', 'Tocuyito', 'Los Guayos', 'Bejuma', 'Mariara']],
            ['VE-H', 'Cojedes', ['San Carlos', 'Tinaquillo', 'Tinaco']],
            ['VE-Y', 'Delta Amacuro', ['Tucupita', 'Pedernales']],
            ['VE-A', 'Distrito Capital', ['Caracas', 'El Paraíso', 'Catia', 'El Valle', 'La Candelaria', 'San Bernardino']],
            ['VE-I', 'Falcón', ['Coro', 'Punto Fijo', 'Tucacas', 'Chichiriviche', 'Dabajuro', 'Churuguara']],
            ['VE-J', 'Guárico', ['San Juan de los Morros', 'Calabozo', 'Valle de la Pascua', 'Zaraza', 'Altagracia de Orituco']],
            ['VE-W', 'La Guaira', ['La Guaira', 'Maiquetía', 'Catia La Mar', 'Macuto', 'Caraballeda', 'Naiguatá']],
            ['VE-K', 'Lara', ['Barquisimeto', 'Cabudare', 'Carora', 'El Tocuyo', 'Quíbor', 'Duaca']],
            ['VE-L', 'Mérida', ['Mérida', 'El Vigía', 'Ejido', 'Tovar', 'Lagunillas', 'Timotes', 'Mucuchíes']],
            ['VE-M', 'Miranda', ['Los Teques', 'Chacao', 'Baruta', 'El Hatillo', 'Petare', 'Guarenas', 'Guatire', 'San Antonio de los Altos', 'Carrizal', 'Charallave', 'Cúa', 'Ocumare del Tuy', 'Higuerote', 'Río Chico']],
            ['VE-N', 'Monagas', ['Maturín', 'Punta de Mata', 'Caripito', 'Caripe', 'Temblador']],
            ['VE-O', 'Nueva Esparta', ['Porlamar', 'Pampatar', 'La Asunción', 'Juan Griego', 'El Valle del Espíritu Santo']],
            ['VE-P', 'Portuguesa', ['Guanare', 'Acarigua', 'Araure', 'Turén', 'Biscucuy']],
            ['VE-R', 'Sucre', ['Cumaná', 'Carúpano', 'Güiria', 'Cariaco', 'Río Caribe']],
            ['VE-S', 'Táchira', ['San Cristóbal', 'Táriba', 'Rubio', 'San Antonio del Táchira', 'Ureña', 'La Grita', 'Colón', 'Palmira']],
            ['VE-T', 'Trujillo', ['Valera', 'Trujillo', 'Boconó', 'Sabana de Mendoza', 'Betijoque']],
            ['VE-U', 'Yaracuy', ['San Felipe', 'Yaritagua', 'Chivacoa', 'Nirgua', 'Cocorote']],
            ['VE-V', 'Zulia', ['Maracaibo', 'San Francisco', 'Cabimas', 'Ciudad Ojeda', 'Machiques', 'Santa Bárbara del Zulia', 'Villa del Rosario', 'Los Puertos de Altagracia', 'Mene Grande']],
            ['VE-Z', 'Dependencias Federales', ['Los Roques', 'La Tortuga']],
        ];

        foreach ($veCatalog as [$code, $name, $cities]) {
            $state = VeState::updateOrCreate(['code' => $code], ['name' => $name]);
            foreach ($cities as $cityName) {
                VeCity::firstOrCreate([
                    've_state_id' => $state->id,
                    'name' => $cityName,
                ]);
            }
        }

        // Backfill existing consular_registrations with canonical IDs & counties
        ConsularRegistration::whereNull('us_state_id')
            ->orWhereNull('ve_state_id')
            ->get()
            ->each(function (ConsularRegistration $r) {
                $updates = [];

                if ($r->us_state) {
                    $st = UsState::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($r->us_state))])
                        ->orWhereRaw('LOWER(code) = ?', [mb_strtolower(trim($r->us_state))])
                        ->first();
                    if ($st) {
                        $updates['us_state_id'] = $st->id;
                        $updates['us_state'] = $st->name;
                        $updates['us_region'] = $st->region;

                        if ($r->us_city) {
                            $city = UsCity::with('county')
                                ->where('us_state_id', $st->id)
                                ->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($r->us_city))])
                                ->first();
                            if ($city) {
                                $updates['us_city_id'] = $city->id;
                                $updates['us_city'] = $city->name;
                                if ($city->county) {
                                    $updates['us_county_id'] = $city->county->id;
                                    $updates['us_county'] = $city->county->name;
                                }
                            }
                        }
                    }
                }

                if ($r->ve_state) {
                    $veSt = VeState::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($r->ve_state))])->first();
                    if ($veSt) {
                        $updates['ve_state_id'] = $veSt->id;
                        $updates['ve_state'] = $veSt->name;

                        if ($r->ve_city) {
                            $veCity = VeCity::where('ve_state_id', $veSt->id)
                                ->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($r->ve_city))])
                                ->first();
                            if ($veCity) {
                                $updates['ve_city_id'] = $veCity->id;
                                $updates['ve_city'] = $veCity->name;
                            }
                        }
                    }
                }

                if (! empty($updates)) {
                    $r->update($updates);
                }
            });
    }
}
